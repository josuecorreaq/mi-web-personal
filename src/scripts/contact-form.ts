import { bindFieldErrors } from './field-errors';

type TurnstileApi = {
	render: (container: string | HTMLElement, options: TurnstileRenderOptions) => string;
	reset: (container?: string | HTMLElement) => void;
};

type TurnstileRenderOptions = {
	sitekey: string;
	theme?: string;
	size?: string;
	callback?: (token: string) => void;
	'expired-callback'?: () => void;
	'error-callback'?: () => void;
};

type ValidationResponse = {
	errors?: Record<string, unknown>;
};

type ContactModalType = 'success' | 'error';

const TURNSTILE_API_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const TURNSTILE_PROXIMITY_MARGIN = '600px 0px';
const DIGIT_PATTERN = /\p{N}/gu;

const getTurnstile = () => (window as Window & { turnstile?: TurnstileApi }).turnstile;

let turnstileScriptPromise: Promise<void> | null = null;

const loadTurnstileScript = () => {
	const turnstile = getTurnstile();

	if (turnstile) {
		return Promise.resolve();
	}

	if (turnstileScriptPromise) {
		return turnstileScriptPromise;
	}

	turnstileScriptPromise = new Promise((resolve, reject) => {
		const script = document.createElement('script');
		script.src = TURNSTILE_API_URL;
		script.async = true;
		script.defer = true;
		script.onload = () => resolve();
		script.onerror = () => reject(new Error('Turnstile failed to load'));
		document.head.append(script);
	});

	return turnstileScriptPromise;
};

const setTurnstileToken = (form: HTMLFormElement, token: string) => {
	let tokenInput = form.querySelector<HTMLInputElement>('input[name="cf-turnstile-response"]');

	if (!tokenInput) {
		tokenInput = document.createElement('input');
		tokenInput.type = 'hidden';
		tokenInput.name = 'cf-turnstile-response';
		form.append(tokenInput);
	}

	tokenInput.value = token;
};

const renderTurnstile = async (form: HTMLFormElement) => {
	const widget = form.querySelector<HTMLElement>('.cf-turnstile');
	const sitekey = widget?.dataset.sitekey;

	if (!widget || !sitekey || widget.dataset.rendered === 'true') return;

	await loadTurnstileScript();

	const turnstile = getTurnstile();

	if (!turnstile || widget.dataset.rendered === 'true') return;

	widget.dataset.widgetId = turnstile.render(widget, {
		sitekey,
		theme: widget.dataset.theme,
		size: widget.dataset.size,
		callback: (token) => setTurnstileToken(form, token),
		'expired-callback': () => setTurnstileToken(form, ''),
		'error-callback': () => setTurnstileToken(form, ''),
	});
	widget.dataset.rendered = 'true';
};

const lazyRenderTurnstile = (form: HTMLFormElement) => {
	if (form.dataset.turnstileEnabled !== 'true') return;

	if (!('IntersectionObserver' in window)) {
		void renderTurnstile(form);
		return;
	}

	const observer = new IntersectionObserver(
		(entries) => {
			if (!entries.some((entry) => entry.isIntersecting)) return;

			observer.disconnect();
			void renderTurnstile(form);
		},
		{
			rootMargin: TURNSTILE_PROXIMITY_MARGIN,
			threshold: 0,
		},
	);

	observer.observe(form);
};

const resetTurnstile = (form: HTMLFormElement) => {
	const widget = form.querySelector<HTMLElement>('.cf-turnstile');
	const turnstile = getTurnstile();

	if (!widget || !turnstile) return;

	turnstile.reset(widget.dataset.widgetId ?? widget);
	setTurnstileToken(form, '');
};

const readJsonSafely = async (response: Response): Promise<ValidationResponse | null> => {
	try {
		return (await response.json()) as ValidationResponse;
	} catch {
		return null;
	}
};

// A visitor who arrives from a service page finds that service already written in the message, in plain
// sight and editable. The origin comes from the referrer, so the links need no parameters.
const prefillService = (form: HTMLFormElement) => {
	const message = form.querySelector<HTMLTextAreaElement>('textarea[name="message"]');

	if (!message || message.value || !document.referrer) return;

	const referrer = new URL(document.referrer);
	if (referrer.origin !== window.location.origin) return;

	const names = JSON.parse(form.dataset.serviceNames ?? '{}') as Record<string, string>;
	const service = names[referrer.pathname];

	if (service) message.value = `${form.dataset.serviceLabel}: ${service}\n\n`;
};

const bindContactForm = (form: HTMLFormElement) => {
	const submitButton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
	const submitText = form.querySelector<HTMLElement>('[data-submit-text]');
	const status = form.querySelector<HTMLElement>('[data-contact-status]');
	const modal = form.querySelector<HTMLDialogElement>('[data-contact-modal]');
	const modalTitle = form.querySelector<HTMLElement>('[data-contact-modal-title]');
	const modalMessage = form.querySelector<HTMLElement>('[data-contact-modal-message]');
	const modalSuccessIcon = form.querySelector<HTMLElement>('[data-contact-modal-success-icon]');
	const modalErrorIcon = form.querySelector<HTMLElement>('[data-contact-modal-error-icon]');
	const modalEmail = form.querySelector<HTMLElement>('[data-contact-modal-email]');
	const modalClose = form.querySelector<HTMLButtonElement>('[data-contact-modal-close]');
	const submitLabel = form.dataset.submitLabel ?? submitText?.textContent ?? '';
	const sendingLabel = form.dataset.sendingLabel ?? submitLabel;
	const isTurnstileEnabled = form.dataset.turnstileEnabled === 'true';
	const validateFields = bindFieldErrors(form);

	const setStatus = (message = '') => {
		if (!status) return;

		status.textContent = message;
	};

	const showStatus = (message: string | undefined, type: ContactModalType) => {
		const safeMessage = message ?? '';

		setStatus(safeMessage);

		if (!modal || !modalTitle || !modalMessage || !modalSuccessIcon || !modalErrorIcon) return;

		modalTitle.textContent =
			type === 'success' ? form.dataset.modalSuccessTitle ?? '' : form.dataset.modalErrorTitle ?? '';
		modalMessage.textContent = safeMessage;
		modalSuccessIcon.hidden = type !== 'success';
		modalErrorIcon.hidden = type !== 'error';

		// Every failure leaves a direct way to write, whatever stopped the form.
		if (modalEmail) {
			modalEmail.hidden = type !== 'error';
		}
		setSubmitting(false);
		submitButton?.focus();
		modal.showModal();
	};

	const setSubmitting = (isSubmitting: boolean) => {
		if (submitButton) {
			submitButton.disabled = isSubmitting;
		}

		if (submitText) {
			submitText.textContent = isSubmitting ? sendingLabel : submitLabel;
		}
	};

	// `showModal()` covers focus trapping, Escape and background inertness natively.
	modalClose?.addEventListener('click', () => modal?.close());
	modal?.addEventListener('click', (event) => {
		// The panel is the dialog itself, so only backdrop clicks target it.
		if (event.target === modal) {
			modal.close();
		}
	});

	form.addEventListener('submit', async (event) => {
		event.preventDefault();

		if (!validateFields()) return;

		if (isTurnstileEnabled) {
			try {
				await renderTurnstile(form);
			} catch {
				showStatus(form.dataset.turnstileErrorMessage ?? form.dataset.errorMessage, 'error');
				return;
			}
		}

		const formData = new FormData(form);
		const token = formData.get('cf-turnstile-response')?.toString() ?? '';

		if (isTurnstileEnabled && !token) {
			showStatus(form.dataset.turnstileRequiredMessage, 'error');
			return;
		}

		if (token) {
			formData.set('website', '');
		}

		formData.set('turnstile_token', token);
		formData.delete('cf-turnstile-response');

		setSubmitting(true);
		setStatus('');

		try {
			const response = await fetch(form.dataset.endpoint ?? form.action, {
				method: 'POST',
				headers: {
					Accept: 'application/json',
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(Object.fromEntries(formData.entries())),
			});
			const responseBody = await readJsonSafely(response);
			const errors = responseBody?.errors ?? {};

			if (response.ok) {
				form.reset();
				resetTurnstile(form);
				showStatus(form.dataset.successMessage, 'success');
				return;
			}

			if (response.status === 429) {
				showStatus(form.dataset.rateLimitMessage ?? form.dataset.errorMessage, 'error');
				return;
			}

			if ('turnstile_token' in errors) {
				resetTurnstile(form);
				showStatus(form.dataset.turnstileErrorMessage ?? form.dataset.errorMessage, 'error');
				return;
			}

			showStatus(form.dataset.errorMessage, 'error');
		} catch {
			showStatus(form.dataset.errorMessage, 'error');
		} finally {
			setSubmitting(false);
		}
	});
};

document.querySelectorAll<HTMLInputElement>('[data-no-digits]').forEach((input) => {
	input.addEventListener('input', () => {
		input.value = input.value.replace(DIGIT_PATTERN, '');
	});
});

document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach((form) => {
	prefillService(form);
	lazyRenderTurnstile(form);
	bindContactForm(form);
});