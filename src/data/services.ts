import type { Locale } from '../i18n/config';
import { servicePages, useTranslations, type ServicePageCopy } from '../i18n/translations';
import { demoPaths } from './demo';
import { notesPaths } from './notes';
import { getProjectById, type Project } from './projects';

/** First publication of the services page; stays fixed across content updates. */
export const SERVICES_PUBLISHED = '2026-10-05';
export const SERVICES_LAST_MODIFIED = '2026-12-14';
/** First publication of the three service pages. */
const SERVICE_PAGES_PUBLISHED = '2026-12-14';

export const servicesPaths: Record<Locale, string> = {
	es: '/servicios/',
	en: '/en/services/',
};

export const servicesRoutePair = {
	es: servicesPaths.es,
	en: servicesPaths.en,
	lastmod: SERVICES_LAST_MODIFIED,
};

export { serviceIds, type ServiceId } from './service-ids';
import type { ServiceId } from './service-ids';

/** A service page exists in the languages listed in `slugs`; each language's copy is in `servicePages`. */
const serviceDefinitions: readonly {
	id: ServiceId;
	slugs: Partial<Record<Locale, string>>;
	/** Case studies that show this service; each one links back to the page. */
	projects: readonly Project['id'][];
	datePublished: string;
	dateModified: string;
}[] = [
	{
		id: 'custom-software',
		slugs: { es: 'software-a-medida', en: 'custom-software-development' },
		projects: [],
		datePublished: SERVICE_PAGES_PUBLISHED,
		dateModified: '2026-12-21',
	},
	{
		id: 'loan-collections',
		slugs: { es: 'sistema-de-cobranzas-y-creditos', en: 'loan-management-software' },
		projects: ['financial-disbursement-management', 'credit-management-platform'],
		datePublished: SERVICE_PAGES_PUBLISHED,
		dateModified: '2026-12-21',
	},
	{
		id: 'api-development',
		slugs: { es: 'desarrollo-de-apis', en: 'api-development' },
		projects: ['financial-disbursement-management'],
		datePublished: SERVICE_PAGES_PUBLISHED,
		dateModified: SERVICE_PAGES_PUBLISHED,
	},
	{
		id: 'web-pages',
		slugs: { es: 'paginas-web-y-landings', en: 'websites-and-landing-pages' },
		// No case study yet: the page points to this site itself as its example.
		projects: [],
		datePublished: SERVICE_PAGES_PUBLISHED,
		dateModified: '2026-12-21',
	},
];

export type Service = ServicePageCopy & {
	readonly id: ServiceId;
	readonly slug: string;
	readonly path: string;
	readonly projects: readonly Project['id'][];
	readonly datePublished: string;
	readonly dateModified: string;
};

export const getServices = (locale: Locale): Service[] => {
	const pages = servicePages[locale];

	if (!pages) return [];

	return serviceDefinitions.map((definition) => {
		const slug = definition.slugs[locale];

		if (!slug) throw new Error(`El servicio ${definition.id} tiene textos en ${locale} pero no slug.`);

		return {
			...pages[definition.id],
			id: definition.id,
			slug,
			path: `${servicesPaths[locale]}${slug}/`,
			projects: definition.projects,
			datePublished: definition.datePublished,
			dateModified: definition.dateModified,
		};
	});
};

export const getServiceById = (locale: Locale, id: ServiceId) =>
	getServices(locale).find((service) => service.id === id);

/** The services the index and the home list, each with its own page when this language has one. */
export const getOfferItems = (locale: Locale) =>
	useTranslations(locale).services.offer.items.map((item) => ({
		...item,
		page: getServiceById(locale, item.service),
	}));

export const getServicesForProject =(locale: Locale, projectId: Project['id']) =>
	getServices(locale).filter((service) => service.projects.includes(projectId));

export const getServiceStaticPaths = (locale: Locale) =>
	getServices(locale).map((service) => ({
		params: { slug: service.slug },
		props: { service },
	}));

/** Each page in every language it has; with both, the sitemap lists them as hreflang alternates. */
export const serviceRoutePairs = serviceDefinitions.map((definition) => ({
	es: definition.slugs.es && `${servicesPaths.es}${definition.slugs.es}/`,
	en: definition.slugs.en && `${servicesPaths.en}${definition.slugs.en}/`,
	lastmod: definition.dateModified,
}));

/** Where an inline link in the service copy points: another service, a note, a case study or, by its full
 * URL, a page outside the site. */
export type LinkTarget =
	| { readonly service: ServiceId }
	| { readonly note: string }
	| { readonly project: Project['id'] }
	| { readonly page: 'demo' }
	| { readonly href: `https://${string}` };

export const resolveLinkTarget = (locale: Locale, target: LinkTarget): string => {
	if ('service' in target) return getServiceById(locale, target.service)?.path ?? servicesPaths[locale];
	if ('note' in target) return `${notesPaths[locale]}${target.note}/`;
	if ('page' in target) return demoPaths[locale];
	if ('href' in target) return target.href;

	return getProjectById(locale, target.project)!.path;
};
