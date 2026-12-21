// Writes the payment schedule as a real PDF in the browser, without a library: a few text operators,
// rules and the site's logo as vectors. The page loads this file only when someone asks for the PDF.

export interface LogoPath {
	/** SVG path data, in the logo's 32 × 32 box. */
	readonly d: string;
	/** Fill as #rrggbb. */
	readonly fill: string;
}

export interface SchedulePdfContent {
	readonly logo: readonly LogoPath[];
	readonly locale: string;
	readonly title: string;
	readonly creditNumber: string;
	/** Label and value pairs under the header, in two columns, row by row. */
	readonly facts: readonly (readonly [label: string, value: string])[];
	readonly columns: readonly string[];
	readonly rows: readonly (readonly string[])[];
	readonly totals: readonly string[];
	readonly disclaimer: string;
	readonly site: string;
	/** "Página {page} de {pages}" */
	readonly pageLabel: string;
}

const page = { width: 595.28, height: 841.89, margin: 44 };
const headerHeight = 72;
const footerTop = 58;
const rowHeight = 19;
/** Center of each column: a narrow one for the number and five equal ones. */
const columnCenters = [67, 136, 228, 320, 412, 504];

const color = {
	canvas: '#09090b',
	brand: '#f7e950',
	onCanvas: '#fafafa',
	onCanvasMuted: '#a1a1aa',
	ink: '#18181b',
	muted: '#52525b',
	stripe: '#f4f4f5',
	head: '#e4e4e7',
	totals: '#d4d4d8',
};

// Advance widths of the standard Helvetica fonts for the characters 32 to 126, in thousandths of an em.
const regularWidths = [
	278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556,
	556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833,
	722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556,
	556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334,
	260, 334, 584,
];
const boldWidths = [
	278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556,
	556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833,
	722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611,
	556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389,
	280, 389, 584,
];

type Font = 'regular' | 'bold';

/** Typographic characters that WinAnsi keeps outside Latin-1. */
const winAnsiExtras: Record<string, number> = {
	'€': 0x80, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97,
};

const toWinAnsi = (text: string) =>
	Array.from(text.normalize('NFC'), (character) => {
		const code = character.codePointAt(0) ?? 0;

		if (character in winAnsiExtras) return String.fromCharCode(winAnsiExtras[character]);
		if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff)) return character;
		return '?';
	}).join('');

const textWidth = (text: string, size: number, font: Font) => {
	const widths = font === 'bold' ? boldWidths : regularWidths;
	// An accented letter is as wide as its base letter.
	const units = Array.from(text.replace(/\u00a0/g, ' ')).reduce(
		(sum, character) => sum + (widths[(character.normalize('NFD').codePointAt(0) ?? 0) - 32] ?? 556),
		0,
	);

	return (units * size) / 1000;
};

const fitText = (text: string, size: number, font: Font, maxWidth: number) => {
	if (textWidth(text, size, font) <= maxWidth) return text;

	let short = text;
	while (short && textWidth(`${short}…`, size, font) > maxWidth) short = short.slice(0, -1);

	return `${short.trimEnd()}…`;
};

const number = (value: number) => String(Math.round(value * 1000) / 1000);

const fillColor = (hex: string) =>
	`${[1, 3, 5].map((start) => number(parseInt(hex.slice(start, start + 2), 16) / 255)).join(' ')} rg`;

/** Turns SVG path data (M, L, H, V, Q and Z, absolute or relative) into PDF path operators. */
const pathOperators = (data: string) => {
	const tokens = data.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)/gi) ?? [];
	const operators: string[] = [];
	let command = '';
	let [x, y, startX, startY] = [0, 0, 0, 0];
	let index = 0;
	const next = () => Number(tokens[index++]);

	while (index < tokens.length) {
		if (/[a-z]/i.test(tokens[index])) command = tokens[index++];

		const relative = command === command.toLowerCase();
		const [originX, originY] = relative ? [x, y] : [0, 0];

		switch (command.toLowerCase()) {
			case 'm':
				x = startX = originX + next();
				y = startY = originY + next();
				operators.push(`${number(x)} ${number(y)} m`);
				// Further pairs after a move are lines.
				command = relative ? 'l' : 'L';
				break;
			case 'l':
				x = originX + next();
				y = originY + next();
				operators.push(`${number(x)} ${number(y)} l`);
				break;
			case 'h':
				x = originX + next();
				operators.push(`${number(x)} ${number(y)} l`);
				break;
			case 'v':
				y = originY + next();
				operators.push(`${number(x)} ${number(y)} l`);
				break;
			case 'q': {
				const controlX = originX + next();
				const controlY = originY + next();
				const endX = originX + next();
				const endY = originY + next();
				// PDF only has cubic curves; this is the exact cubic of the same quadratic.
				const points = [
					x + (2 / 3) * (controlX - x),
					y + (2 / 3) * (controlY - y),
					endX + (2 / 3) * (controlX - endX),
					endY + (2 / 3) * (controlY - endY),
					endX,
					endY,
				];
				operators.push(`${points.map(number).join(' ')} c`);
				[x, y] = [endX, endY];
				break;
			}
			case 'z':
				operators.push('h');
				[x, y] = [startX, startY];
				break;
			default:
				throw new Error(`Unsupported path command: ${command}`);
		}
	}

	return operators.join('\n');
};

interface TextOptions {
	readonly size: number;
	readonly font?: Font;
	readonly fill?: string;
	readonly align?: 'left' | 'center' | 'right';
}

const drawText = (text: string, x: number, y: number, { size, font = 'regular', fill = color.ink, align = 'left' }: TextOptions) => {
	const left = x - textWidth(text, size, font) * { left: 0, center: 0.5, right: 1 }[align];
	const escaped = toWinAnsi(text).replace(/[\\()]/g, '\\$&');

	return `BT ${fillColor(fill)} /${font === 'bold' ? 'F2' : 'F1'} ${size} Tf ${number(left)} ${number(y)} Td (${escaped}) Tj ET`;
};

const drawRect = (x: number, y: number, width: number, height: number, fill: string) =>
	`${fillColor(fill)} ${number(x)} ${number(y)} ${number(width)} ${number(height)} re f`;

const drawHeader = (content: SchedulePdfContent) => {
	const bottom = page.height - headerHeight;
	const right = page.width - page.margin;
	const scale = 1.9;
	// The mark is centered on y = 15.4 of its box, and SVG's y axis points down.
	const logoY = bottom + headerHeight / 2 + 15.4 * scale;

	return [
		drawRect(0, bottom, page.width, headerHeight, color.canvas),
		`q ${scale} 0 0 ${-scale} ${page.margin} ${number(logoY)} cm`,
		...content.logo.map((path) => `${fillColor(path.fill)}\n${pathOperators(path.d)}\nf`),
		'Q',
		drawText(content.title, right, bottom + 40, { size: 15, font: 'bold', fill: color.onCanvas, align: 'right' }),
		drawText(content.creditNumber, right, bottom + 23, { size: 9.5, fill: color.brand, align: 'right' }),
	];
};

const drawFacts = (facts: SchedulePdfContent['facts'], top: number) => {
	// The left column is wider: it holds the client's name.
	const middle = 360;
	const labelWidth = 96;

	return facts.flatMap(([label, value], index) => {
		const x = index % 2 === 0 ? page.margin : middle;
		const y = top - Math.floor(index / 2) * 18;
		const available = (index % 2 === 0 ? middle - 16 : page.width - page.margin) - x - labelWidth;

		return [
			drawText(label, x, y, { size: 9.5, fill: color.muted }),
			drawText(fitText(value, 9.5, 'bold', available), x + labelWidth, y, { size: 9.5, font: 'bold' }),
		];
	});
};

/** One line of the table, over its band of color when it has one. */
const drawRow = (cells: readonly string[], y: number, { font, band }: { readonly font?: Font; readonly band?: string }) => [
	...(band ? [drawRect(page.margin, y - 6, page.width - page.margin * 2, rowHeight, band)] : []),
	...cells.map((cell, index) => drawText(cell, columnCenters[index], y, { size: 9.5, font, align: 'center' })),
];

const layOutPages = (content: SchedulePdfContent) => {
	const pages: string[][] = [];
	const factsTop = page.height - headerHeight - 32;
	let y = 0;

	const startPage = (isFirst: boolean) => {
		pages.push(drawHeader(content));
		y = isFirst ? factsTop - Math.ceil(content.facts.length / 2) * 18 - 16 : page.height - headerHeight - 32;
		if (isFirst) pages[0].push(...drawFacts(content.facts, factsTop));
		pages.at(-1)?.push(...drawRow(content.columns, y, { font: 'bold', band: color.head }));
		y -= rowHeight;
	};

	startPage(true);
	content.rows.forEach((row, index) => {
		// The last row takes the totals with it, so they never open a page on their own.
		const needed = index === content.rows.length - 1 ? rowHeight * 2 : rowHeight;
		if (y - needed < footerTop) startPage(false);
		pages.at(-1)?.push(...drawRow(row, y, { band: index % 2 === 0 ? color.stripe : undefined }));
		y -= rowHeight;
	});
	pages.at(-1)?.push(...drawRow(content.totals, y, { font: 'bold', band: color.totals }));

	pages.forEach((operators, index) => {
		const label = content.pageLabel.replace('{page}', String(index + 1)).replace('{pages}', String(pages.length));
		operators.push(
			drawText(content.disclaimer, page.margin, 34, { size: 8.5, fill: color.muted }),
			drawText(`${content.site}  ·  ${label}`, page.width - page.margin, 34, { size: 8.5, fill: color.muted, align: 'right' }),
		);
	});

	return pages.map((operators) => operators.join('\n'));
};

/** Document strings go as UTF-16, which every reader shows with its accents. */
const documentString = (text: string) =>
	`<FEFF${Array.from({ length: text.length }, (_, index) => text.charCodeAt(index).toString(16).padStart(4, '0')).join('')}>`;

export const buildSchedulePdf = (content: SchedulePdfContent): Uint8Array<ArrayBuffer> => {
	const streams = layOutPages(content);
	const firstPageId = 6;
	const pageIds = streams.map((_, index) => firstPageId + index * 2);
	const objects = [
		`<< /Type /Catalog /Pages 2 0 R /Lang (${content.locale}) /ViewerPreferences << /DisplayDocTitle true >> >>`,
		`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`,
		'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
		'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
		`<< /Title ${documentString(`${content.title} ${content.creditNumber}`)} /Author ${documentString(content.site)} >>`,
		...streams.flatMap((stream, index) => [
			`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page.width} ${page.height}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${pageIds[index] + 1} 0 R >>`,
			`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
		]),
	];

	// Every character is one byte (WinAnsi), so string length and byte offset are the same.
	let body = '%PDF-1.4\n';
	const offsets = objects.map((object, index) => {
		const offset = body.length;
		body += `${index + 1} 0 obj\n${object}\nendobj\n`;
		return offset;
	});
	const crossReference = body.length;
	body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
	body += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
	body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${crossReference}\n%%EOF\n`;

	return Uint8Array.from(body, (character) => character.charCodeAt(0));
};
