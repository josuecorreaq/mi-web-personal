// Counts clicks on the contact actions (email, CV) so organic visits can be tied to contacts. The API
// stores only the action and the page path: no cookie, IP or identifier, so no visitor is followed.
const contactEndpoint = import.meta.env.PUBLIC_CONTACT_API_URL;
// The events route sits next to the contact one: .../api/contact becomes .../api/events.
const eventsEndpoint = contactEndpoint ? new URL('events', contactEndpoint).href : undefined;

type ConversionType = 'email' | 'cv';

const send = (type: ConversionType) => {
	if (!eventsEndpoint) return;

	// keepalive lets the request finish when the click opens the mail app or leaves the page.
	fetch(eventsEndpoint, {
		method: 'POST',
		mode: 'cors',
		credentials: 'omit',
		keepalive: true,
		headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
		body: JSON.stringify({ type, path: window.location.pathname }),
	}).catch(() => {});
};

const typeOf = (target: Element): ConversionType | undefined => {
	if (target.closest('a[href^="mailto:"]')) return 'email';
	if (target.closest('[data-cv-open]')) return 'cv';
	return undefined;
};

// Dev builds point at the production API through .env, so only a production build counts.
if (import.meta.env.PROD) {
	document.addEventListener('click', (event) => {
		const type = event.target instanceof Element ? typeOf(event.target) : undefined;
		if (type) send(type);
	});
}
