import { bindFieldErrors } from './field-errors';
import {
	createSchedule,
	dueDate,
	formatAmount,
	formatDate,
	formatMoney,
	monthlyRate,
	startDate,
	type CreditTerms,
	type PaymentFrequency,
	type PaymentMethod,
	type Schedule,
} from './payment-schedule';
import type { LogoPath, SchedulePdfContent } from './schedule-pdf';

/** What the component hands over in `data-config`. */
export interface DemoConfig {
	readonly locale: 'es' | 'en';
	readonly currency: string;
	readonly logo: readonly LogoPath[];
	readonly frequencies: Record<PaymentFrequency, { readonly count: string; readonly countOne: string }>;
	readonly methods: Record<PaymentMethod, { readonly label: string }>;
	readonly compare: Record<PaymentMethod | 'more' | 'less' | 'same', string>;
	readonly labels: {
		readonly title: string;
		readonly client: string;
		readonly amount: string;
		readonly method: string;
		readonly rate: string;
		/** "{rate} %" */
		readonly rateValue: string;
		readonly monthlyRate: string;
		readonly payment: string;
		readonly installments: string;
		readonly disbursement: string;
		readonly grace: string;
		readonly start: string;
		readonly interestTotal: string;
		readonly total: string;
		readonly totals: string;
		readonly columns: readonly string[];
		readonly disclaimer: string;
		readonly pageLabel: string;
		readonly fileName: string;
	};
}

/** Today in the visitor's own calendar, as the date field wants it. */
const today = () => {
	const now = new Date();
	return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
};

const element = <Tag extends keyof HTMLElementTagNameMap>(tag: Tag, text: string, className = '') => {
	const node = document.createElement(tag);
	node.textContent = text;
	if (className) node.className = className;
	return node;
};

const bindDemo = (demo: HTMLElement) => {
	const config = JSON.parse(demo.dataset.config ?? '{}') as DemoConfig;
	const { labels, locale } = config;
	const find = <Type extends HTMLElement>(selector: string) => demo.querySelector<Type>(selector)!;
	const form = find<HTMLFormElement>('[data-credit-form]');
	const result = find('[data-credit-result]');
	const heading = find('[data-credit-heading]');
	const download = find<HTMLButtonElement>('[data-credit-download]');
	const status = find('[data-credit-status]');
	const money = (cents: number) => formatMoney(cents, config.currency);
	const percent = (rate: number | string) => labels.rateValue.replace('{rate}', String(rate));
	const control = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
	const validate = bindFieldErrors(form);
	let created = 0;
	let content: SchedulePdfContent | undefined;

	const readTerms = (): CreditTerms => ({
		amount: Math.round(control('amount').valueAsNumber * 100),
		rate: control('rate').valueAsNumber,
		installments: control('installments').valueAsNumber,
		frequency: control('frequency').value as PaymentFrequency,
		method: control('method').value as PaymentMethod,
	});

	const countOf = ({ frequency, installments }: CreditTerms) =>
		config.frequencies[frequency][installments === 1 ? 'countOne' : 'count'].replace('{count}', String(installments));

	const setPreview = (key: string, text: string) => {
		find(`[data-preview="${key}"]`).textContent = text;
	};

	const readStart = () => startDate(control('date').value, control('grace').valueAsNumber);
	const showDate = (date: string) => formatDate(new Date(date), locale);

	const updatePreview = () => {
		if (['date', 'grace'].every((name) => control(name).value && control(name).validity.valid)) {
			find('[data-credit-start]').textContent = showDate(readStart());
		}

		// While a figure is half typed, the last valid result stays.
		if (!['amount', 'rate', 'installments'].every((name) => control(name).value && control(name).validity.valid)) return;

		const terms = readTerms();
		const schedule = createSchedule(terms);
		const otherMethod = terms.method === 'french' ? 'equal' : 'french';
		const difference = createSchedule({ ...terms, method: otherMethod }).total - schedule.total;
		const comparison = difference === 0 ? 'same' : difference > 0 ? 'more' : 'less';

		setPreview('payment', money(schedule.payment));
		setPreview('count', countOf(terms));
		setPreview('monthly-rate', percent(monthlyRate(terms).toFixed(2)));
		setPreview('interest', money(schedule.totalInterest));
		setPreview('total', money(schedule.total));
		setPreview(
			'compare',
			config.compare[comparison]
				.replace('{method}', config.compare[otherMethod])
				.replace('{difference}', money(Math.abs(difference))),
		);
	};

	const describe = (terms: CreditTerms, schedule: Schedule): SchedulePdfContent => {
		const start = readStart();

		return {
			logo: config.logo,
			locale,
			title: labels.title,
			creditNumber: `DEMO-${String(created).padStart(4, '0')}`,
			facts: [
				[labels.client, control('client').value.trim()],
				[labels.amount, money(terms.amount)],
				[labels.method, config.methods[terms.method].label],
				[labels.rate, percent(terms.rate)],
				[labels.installments, countOf(terms)],
				[labels.monthlyRate, percent(monthlyRate(terms).toFixed(2))],
				[labels.disbursement, showDate(control('date').value)],
				[labels.grace, control('grace').value],
				[labels.start, showDate(start)],
				[labels.payment, money(schedule.payment)],
				[labels.interestTotal, money(schedule.totalInterest)],
				[labels.total, money(schedule.total)],
			],
			columns: labels.columns,
			rows: schedule.rows.map((row) => [
				String(row.number),
				formatDate(dueDate(start, terms.frequency, row.number), locale),
				...[row.principal, row.interest, row.payment, row.balance].map(formatAmount),
			]),
			totals: ['', labels.totals, ...[terms.amount, schedule.totalInterest, schedule.total].map(formatAmount), ''],
			disclaimer: labels.disclaimer,
			site: 'josuecorreaq.com',
			pageLabel: labels.pageLabel,
		};
	};

	const showCredit = (credit: SchedulePdfContent) => {
		find('[data-credit-number]').textContent = credit.creditNumber;
		find('[data-credit-facts]').replaceChildren(
			...credit.facts.map(([label, value]) => {
				const fact = document.createElement('div');
				fact.className = 'min-w-0';
				fact.append(element('dt', label, 'text-[0.9375rem] text-muted'), element('dd', value, 'mt-1 font-medium tabular-nums [overflow-wrap:anywhere]'));
				return fact;
			}),
		);
		find('[data-credit-rows]').replaceChildren(
			...credit.rows.map((cells) => {
				const row = document.createElement('tr');
				const [number, ...rest] = cells;
				const header = element('th', number);
				header.scope = 'row';
				row.append(header, ...rest.map((cell) => element('td', cell)));
				return row;
			}),
		);
		find('[data-credit-totals]').replaceChildren(...credit.totals.map((cell) => element('td', cell)));
		status.textContent = '';
		result.hidden = false;
		heading.focus({ preventScroll: true });
		result.scrollIntoView({ block: 'start' });
	};

	control('date').value ||= today();
	updatePreview();
	form.addEventListener('input', updatePreview);

	form.addEventListener('submit', (event) => {
		event.preventDefault();
		if (!validate()) return;

		const terms = readTerms();
		created += 1;
		content = describe(terms, createSchedule(terms));
		showCredit(content);
	});

	download.addEventListener('click', async () => {
		if (!content) return;

		status.textContent = '';
		download.disabled = true;

		try {
			const { buildSchedulePdf } = await import('./schedule-pdf');
			const url = URL.createObjectURL(new Blob([buildSchedulePdf(content)], { type: 'application/pdf' }));
			const link = document.createElement('a');
			link.href = url;
			link.download = `${labels.fileName}-${content.creditNumber}.pdf`;
			link.click();
			// Some phones read the file after the click returns.
			window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
		} catch {
			status.textContent = status.dataset.error ?? '';
		} finally {
			download.disabled = false;
		}
	});
};

document.querySelectorAll<HTMLElement>('[data-credit-demo]').forEach(bindDemo);
