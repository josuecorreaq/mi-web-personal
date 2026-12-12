import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import type { Note } from './notes';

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

const noteCard = (note: Note, logoSrc: string): Node => {
	const label = note.locale === 'es' ? 'NOTA TÉCNICA' : 'TECHNICAL NOTE';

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
					fontSize: titleSize(note.title),
					lineHeight: 1.06,
					// -0.03em, like the page title.
					letterSpacing: titleSize(note.title) * -0.03,
					color: color.ink,
				},
				note.title,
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
					el('div', { display: 'flex', alignItems: 'center', gap: 16 }, [
						el('div', { width: 12, height: 12, backgroundColor: color.brand }),
						// Two tags keep the line on one row next to the domain.
						mono(note.tags.slice(0, 2).join(' · ')),
					]),
					mono('josuecorreaq.com'),
				],
			),
		],
		),
	]);
};

export const noteOgImagePath = (note: Note) =>
	`${note.locale === 'es' ? '/og/notas/' : '/og/notes/'}${note.slug}.png`;

/** The note's social card as a PNG, rendered at build time. */
export const renderNoteOgImage = async (note: Note) => {
	const svg = await satori(noteCard(note, await loadLogo()) as Parameters<typeof satori>[0], {
		...ogImageSize,
		fonts: await loadFonts(),
	});

	return new Resvg(svg, { fitTo: { mode: 'width', value: ogImageSize.width } }).render().asPng();
};
