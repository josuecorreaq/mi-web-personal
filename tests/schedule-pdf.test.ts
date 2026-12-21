import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createSchedule, dueDate, formatAmount, formatDate, formatMoney } from '../src/scripts/payment-schedule.ts';
import { buildSchedulePdf, type SchedulePdfContent } from '../src/scripts/schedule-pdf.ts';

const svg = await readFile(new URL('../public/logo.svg', import.meta.url), 'utf8');
const paths = Array.from(svg.matchAll(/<path class="(\w)" d="([^"]+)"/g), ([, name, d]) => ({
	d,
	fill: svg.match(new RegExp(`\\.${name}\\{fill:(#[0-9a-f]{6})\\}`))![1],
}));

const contentFor = (installments: number, client = 'María Núñez (ejemplo)'): SchedulePdfContent => {
	const schedule = createSchedule({ amount: 50_000_000, rate: 36, installments, frequency: 'monthly', method: 'french' });
	const money = (cents: number) => formatMoney(cents, 'S/');

	return {
		logo: paths,
		locale: 'es',
		title: 'Cronograma de pagos',
		creditNumber: 'DEMO-0001',
		facts: [
			['Cliente', client],
			['Monto', money(50_000_000)],
			['Tipo de cuota', 'Francés'],
			['Tasa de interés', '36 %'],
			['Cuotas', `${installments} mensuales`],
			['Tasa mensual', '3.00 %'],
			['Desembolso', '16/01/2027'],
			['Días de gracia', '15'],
			['Fecha de inicio', '31/01/2027'],
			['Cuota', money(schedule.payment)],
			['Interés total', money(schedule.totalInterest)],
			['Total a pagar', money(schedule.total)],
		],
		columns: ['N°', 'F. VENCIMIENTO', 'CAPITAL', 'INTERÉS', 'CUOTA', 'SALDO'],
		rows: schedule.rows.map((row) => [
			String(row.number),
			formatDate(dueDate('2027-01-31', 'monthly', row.number), 'es'),
			...[row.principal, row.interest, row.payment, row.balance].map(formatAmount),
		]),
		totals: ['', 'TOTAL', ...[50_000_000, schedule.totalInterest, schedule.total].map(formatAmount), ''],
		disclaimer: 'Demostración con datos ficticios, sin valor contractual.',
		site: 'josuecorreaq.com',
		pageLabel: 'Página {page} de {pages}',
	};
};

const read = (bytes: Uint8Array) => Buffer.from(bytes).toString('latin1');

test('el PDF está bien formado: cada objeto está donde dice la tabla de referencias', async () => {
	const bytes = buildSchedulePdf(contentFor(60));
	const text = read(bytes);
	const start = Number(text.match(/startxref\n(\d+)/)?.[1]);
	const offsets = Array.from(text.slice(start).matchAll(/^(\d{10}) 00000 n /gm), ([, offset]) => Number(offset));

	assert.ok(text.startsWith('%PDF-1.4'));
	assert.ok(text.slice(start).startsWith('xref'));
	offsets.forEach((offset, index) => assert.ok(text.slice(offset).startsWith(`${index + 1} 0 obj`)));
	for (const [, length, stream] of text.matchAll(/\/Length (\d+) >>\nstream\n([\s\S]*?)\nendstream/g)) {
		assert.equal(stream.length, Number(length));
	}
	if (process.env.PDF_OUT) await writeFile(process.env.PDF_OUT, bytes);
});

test('cada hoja lleva el logo, el aviso y su número, y están todas las cuotas', () => {
	for (const installments of [1, 12, 26, 27, 28, 29, 30, 31, 32, 60]) {
		const text = read(buildSchedulePdf(contentFor(installments)));
		const pages = text.match(/\/Type \/Page /g)?.length ?? 0;
		const count = (needle: string) => text.split(needle).length - 1;

		assert.equal(count('sin valor contractual'), pages);
		assert.equal(count('0.969 0.914 0.314 rg\n'), pages);
		assert.equal(count(`de ${pages})`), pages);
		assert.equal(count('(TOTAL)'), 1);
		assert.ok(text.includes(`(${formatDate(dueDate('2027-01-31', 'monthly', installments), 'es')})`));
	}
});

test('un nombre con paréntesis, emojis o muy largo no rompe el documento', () => {
	const text = read(buildSchedulePdf(contentFor(3, `(a\\b) 😀 ${'Ñandú '.repeat(20)}`)));

	assert.ok(text.includes('(\\(a\\\\b\\) ? \u00d1and\u00fa'));
	assert.ok(text.includes('\u0085) Tj'));
});
