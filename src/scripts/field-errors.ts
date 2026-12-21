type Field = HTMLInputElement | HTMLTextAreaElement;

/**
 * Each field says what is wrong right under itself, in the language of the page. A field takes part when
 * it carries `data-required-message` and `data-invalid-message`, and its error is the first element its
 * `aria-describedby` names. Without script the browser's own validation still applies.
 * Returns the check to run on submit: it shows every error, focuses the first and tells if all is well.
 */
export const bindFieldErrors = (form: HTMLFormElement) => {
	const fields = Array.from(form.querySelectorAll<Field>('[data-required-message]'));

	const readError = (field: Field) => {
		// A date or a number half typed reads as empty, but it is a mistake and not a missing value.
		if (!field.value.trim() && !field.validity.badInput) return field.dataset.requiredMessage ?? '';
		return field.validity.valid ? '' : field.dataset.invalidMessage ?? field.validationMessage;
	};

	const showError = (field: Field, message: string) => {
		const error = document.getElementById(field.getAttribute('aria-describedby')?.split(' ')[0] ?? '');
		const text = error?.querySelector('[data-field-error-text]');

		if (message) {
			field.setAttribute('aria-invalid', 'true');
		} else {
			field.removeAttribute('aria-invalid');
		}

		if (error && text) {
			text.textContent = message;
			error.hidden = !message;
		}
	};

	form.noValidate = true;

	fields.forEach((field) => {
		// Leaving an empty field is not a mistake yet; sending it is.
		field.addEventListener('blur', () => {
			if (field.value.trim() || field.validity.badInput) showError(field, readError(field));
		});
		// Once a field shows an error, it clears as soon as the text is right.
		field.addEventListener('input', () => {
			if (field.hasAttribute('aria-invalid')) showError(field, readError(field));
		});
	});

	return () => {
		fields.forEach((field) => showError(field, readError(field)));
		const firstInvalid = fields.find((field) => field.hasAttribute('aria-invalid'));
		firstInvalid?.focus();

		return !firstInvalid;
	};
};
