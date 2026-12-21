import type { Locale } from '../i18n/config';
import type { PaymentFrequency, PaymentMethod } from '../scripts/payment-schedule';

/** The interactive demo: an invented credit, its payment schedule and the PDF. */
export const demoPaths: Record<Locale, string> = {
	es: '/demo/cronograma-de-pagos/',
	en: '/en/demo/payment-schedule/',
};

export const DEMO_PUBLISHED = '2026-12-21';
export const DEMO_LAST_MODIFIED = '2026-12-21';

export const demoRoutePair = { ...demoPaths, lastmod: DEMO_LAST_MODIFIED };

export const demoCurrency: Record<Locale, string> = { es: 'S/', en: 'US$' };

/** What the form opens with; the page renders this example at build time. Amount in whole units. */
export const demoDefaults = {
	amount: 5000,
	/** Of the whole loan, in percent. */
	rate: 18,
	installments: 12,
	graceDays: 0,
	frequency: 'monthly' as PaymentFrequency,
	method: 'french' as PaymentMethod,
};

/** The arithmetic is tested over this whole range (tests/payment-schedule.test.ts). */
export const demoLimits = {
	amount: { min: 500, max: 500_000 },
	rate: { min: 0, max: 100 },
	installments: { min: 1, max: 60 },
	graceDays: { min: 0, max: 90 },
};
