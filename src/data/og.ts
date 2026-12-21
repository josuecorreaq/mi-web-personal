import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import type { Locale } from '../i18n/config';
import { useTranslations } from '../i18n/translations';
import type { Note } from './notes';
import type { Service } from './services';

// Satori reads TTF, OTF and WOFF but not WOFF2 or variable fonts, so the social cards use the static
// WOFF cuts of the site's two typefaces from Fontsource instead of the variable WOFF2 the pages load.
const require = createRequire(import.meta.url);
const fontFile = (path: string) => readFile(require.resolve(path));

let fonts: Promise<Parameters<typeof satori>[1]['fonts']> | undefined;

const loadFonts = () =>
	(fonts ??= Promise.all([
		// Titles use weight 640 on the site; 600 is the closest static cut.
		fontFile('@fontsource/tasa-orbiter/files/tasa-orbiter-latin-600-normal.woff'),
		fontFile('@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff'),
	]).then(([display, mono]) => [
		{ name: 'TASA Orbiter', data: display, weight: 600, style: 'normal' },
		{ name: 'Geist Mono', data: mono, weight: 500, style: 'normal' },
	]));

// The dark theme's tokens from global.css: the same palette as the portfolio's own card.
const color = {
	background: '#09090b',
	ink: '#fafafa',
	muted: '#a1a1aa',
	line: '#3f3f46',
	brand: '#f7e950',
};

export const ogImageSize = { width: 1200, height: 630 };

// The site's own logo file, so the card shows exactly the mark in the header and the favicon.
let logo: Promise<string> | undefined;

const loadLogo = () =>
	(logo ??= readFile(resolve(process.cwd(), 'public/logo.svg')).then(
		(svg) => `data:image/svg+xml;base64,${svg.toString('base64')}`,
	));

type Node = { type: string; props: Record<string, unknown> };

const el = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
	type,
	props: { style, children },
});

const mono = (text: string, style: Record<string, unknown> = {}) =>
	el('span', { fontFamily: 'Geist Mono', fontSize: 24, color: color.muted, whiteSpace: 'nowrap', ...style }, text);

/** Size steps down for longer titles so every one fits in three lines. */
const titleSize = (title: string) => (title.length > 56 ? 62 : title.length > 40 ? 70 : 78);

/** What a card shows: a label beside the logo, the title, and one line at the foot. */
interface Card {
	readonly label: string;
	readonly title: string;
	readonly footer: string;
}

const card = ({ label, title, footer }: Card, logoSrc: string): Node => {

	// Satori adds padding to the canvas size, so the margins come from a fixed-size inner box instead.
	return el('div', { width: '100%', height: '100%', display: 'flex', backgroundColor: color.background }, [
		el(
		'div',
		{
			width: ogImageSize.width - 160,
			height: ogImageSize.height - 136,
			margin: '72px 80px 64px',
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'space-between',
		},
		[
			el('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, [
				// The mark sits in the middle of a square viewBox, so the box is taller than the glyphs.
				{ type: 'img', props: { src: logoSrc, width: 128, height: 128, style: { margin: '-34px 0' } } },
				mono(label, { color: color.brand, fontSize: 24, letterSpacing: 2 }),
			]),
			el(
				'div',
				{
					display: 'flex',
					maxWidth: 1000,
					fontFamily: 'TASA Orbiter',
					fontWeight: 600,
					fontSize: titleSize(title),
					lineHeight: 1.06,
					// -0.03em, like the page title.
					letterSpacing: titleSize(title) * -0.03,
					color: color.ink,
				},
				title,
			),
			el(
				'div',
				{
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
					borderTop: `1px solid ${color.line}`,
					paddingTop: 28,
				},
				[
					mono(footer),
					mono('josuecorreaq.com'),
				],
			),
		],
		),
	]);
};

export const noteOgImagePath = (note: Note) =>
	`${note.locale === 'es' ? '/og/notas/' : '/og/notes/'}${note.slug}.png`;

const renderCard = async (content: Card) => {
	const svg = await satori(card(content, await loadLogo()) as Parameters<typeof satori>[0], {
		...ogImageSize,
		fonts: await loadFonts(),
	});

	return new Resvg(svg, { fitTo: { mode: 'width', value: ogImageSize.width } }).render().asPng();
};

/** The note's social card as a PNG, rendered at build time. */
export const renderNoteOgImage = (note: Note) =>
	renderCard({
		label: note.locale === 'es' ? 'NOTA TÉCNICA' : 'TECHNICAL NOTE',
		title: note.title,
		// Two tags keep the line on one row next to the domain.
		footer: note.tags.slice(0, 2).join(' · '),
	});

export const serviceOgImagePath = (locale: Locale, service: Service) =>
	`${locale === 'es' ? '/og/servicios/' : '/og/services/'}${service.slug}.png`;

/** The service page's social card: its heading, and under it the line the header menu shows. */
export const renderServiceOgImage = (locale: Locale, service: Service) =>
	renderCard({
		label: locale === 'es' ? 'SERVICIO' : 'SERVICE',
		title: service.hero.title,
		footer: service.tagline,
	});

export const servicesOgImagePath = (locale: Locale) => (locale === 'es' ? '/og/servicios.png' : '/og/services.png');

/** The services index's social card: its heading, and under it where and how I work. */
export const renderServicesOgImage = (locale: Locale) => {
	const { hero } = useTranslations(locale).services;

	return renderCard({
		label: locale === 'es' ? 'SERVICIOS' : 'SERVICES',
		title: hero.title,
		footer: hero.facts.map((fact) => fact.value).join(' · '),
	});
};

export const demoOgImagePath = (locale: Locale) =>
	locale === 'es' ? '/og/demo/cronograma-de-pagos.png' : '/og/demo/payment-schedule.png';

/** The demo's social card: its heading, and under it the two types of installment. */
export const renderDemoOgImage = (locale: Locale) => {
	const { title, form } = useTranslations(locale).demo;

	return renderCard({
		label: 'DEMO',
		title,
		footer: `${form.methods.french.label} · ${form.methods.equal.label}`,
	});
};
