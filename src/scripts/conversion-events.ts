// Counts clicks on the contact actions (email, CV) so organic visits can be tied to contacts, and the
// services chosen in the header menu (desktop and mobile) or in the service cards of the home and the
// services index. The API stores only the action, the page path and, for the services, the one chosen:
// no cookie, IP or identifier, so no visitor is followed.
const contactEndpoint = import.meta.env.PUBLIC_CONTACT_API_URL;
// The events route sits next to the contact one: .../api/contact becomes .../api/events.
const eventsEndpoint = contactEndpoint ? new URL('events', contactEndpoint).href : undefined;

type ConversionType = 'email' | 'cv' | 'service-menu' | 'service-card';
type ConversionEvent = { type: ConversionType; target?: string };

const send = ({ type, target }: ConversionEvent) => {
	if (!eventsEndpoint) return;

	// keepalive lets the request finish when the click opens the mail app or leaves the page.
	fetch(eventsEndpoint, {
		method: 'POST',
		mode: 'cors',
		credentials: 'omit',
		keepalive: true,
		headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
		body: JSON.stringify({ type, path: window.location.pathname, target }),
	}).catch(() => {});
};

const eventOf = (target: Element): ConversionEvent | undefined => {
	if (target.closest('a[href^="mailto:"]')) return { type: 'email' };
	if (target.closest('[data-cv-open]')) return { type: 'cv' };

	// A menu link or a card sends the service chosen (its ServiceId), not its URL: a language without the
	// service's page links to an anchor of the index, so the URL would not tell the services apart.
	const serviceLink = target.closest<HTMLAnchorElement>('a[data-event="service-menu"][data-service], a[data-event="service-card"][data-service]');
	if (serviceLink) {
		return {
			type: serviceLink.dataset.event as 'service-menu' | 'service-card',
			target: serviceLink.dataset.service,
		};
	}

	return undefined;
};

// Dev builds point at the production API through .env, so only a production build counts.
if (import.meta.env.PROD) {
	document.addEventListener('click', (event) => {
		const conversion = event.target instanceof Element ? eventOf(event.target) : undefined;
		if (conversion) send(conversion);
	});
}
