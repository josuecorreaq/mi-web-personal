// The arithmetic behind the credit demo, with nothing about the page in it. Amounts are whole cents, so
// a schedule always adds up; only the rate is a decimal. Generic formulas, taken from no client system.

/** `french`: level payment, interest on the balance. `equal`: principal and interest split evenly. */
export type PaymentMethod = 'french' | 'equal';
export type PaymentFrequency = 'monthly' | 'biweekly' | 'weekly';

export interface CreditTerms {
	/** In cents. */
	readonly amount: number;
	/** Rate of the whole loan, in percent with up to two decimals: 18 over 12 installments is 1.5 for each. */
	readonly rate: number;
	readonly installments: number;
	readonly frequency: PaymentFrequency;
	readonly method: PaymentMethod;
}

export interface Installment {
	readonly number: number;
	readonly payment: number;
	readonly principal: number;
	readonly interest: number;
	/** What is still owed after this payment. */
	readonly balance: number;
}

export interface Schedule {
	readonly rows: readonly Installment[];
	/** The regular payment; the last one may differ by the rounding it absorbs. */
	readonly payment: number;
	readonly totalInterest: number;
	readonly total: number;
}

/** How many installments fit in a month. */
const installmentsPerMonth: Record<PaymentFrequency, number> = { monthly: 1, biweekly: 2, weekly: 4 };
const periodDays = { biweekly: 14, weekly: 7 };

/** The rate as whole hundredths of a point, so 1.15 stays exact. */
const toHundredths = (rate: number) => Math.round(rate * 100);

/** The loan's rate taken to one month, in percent and rounded to two decimals. */
export const monthlyRate = ({ rate, installments, frequency }: Pick<CreditTerms, 'rate' | 'installments' | 'frequency'>) =>
	Math.round((toHundredths(rate) * installmentsPerMonth[frequency]) / installments) / 100;

const frenchRows = ({ amount, rate: loanRate, installments }: CreditTerms): Installment[] => {
	const rate = toHundredths(loanRate) / 10_000 / installments;
	const payment = Math.round(
		rate === 0 ? amount / installments : (amount * rate) / (1 - (1 + rate) ** -installments),
	);
	let balance = amount;

	return Array.from({ length: installments }, (_, index) => {
		const isLast = index === installments - 1;
		const interest = Math.round(balance * rate);
		const principal = isLast ? balance : payment - interest;
		balance -= principal;

		return { number: index + 1, payment: principal + interest, principal, interest, balance };
	});
};

const equalRows = ({ amount, rate, installments }: CreditTerms): Installment[] => {
	const totalInterest = Math.round((amount * toHundredths(rate)) / 10_000);
	const principalShare = Math.floor(amount / installments);
	const interestShare = Math.floor(totalInterest / installments);
	const rest = installments - 1;
	let balance = amount;

	return Array.from({ length: installments }, (_, index) => {
		const isLast = index === rest;
		const principal = isLast ? balance : principalShare;
		const interest = isLast ? totalInterest - interestShare * rest : interestShare;
		balance -= principal;

		return { number: index + 1, payment: principal + interest, principal, interest, balance };
	});
};

export const createSchedule = (terms: CreditTerms): Schedule => {
	const rows = terms.method === 'french' ? frenchRows(terms) : equalRows(terms);
	const totalInterest = rows.reduce((sum, row) => sum + row.interest, 0);

	return { rows, payment: rows[0].payment, totalInterest, total: terms.amount + totalInterest };
};

/**
 * The day the first period starts (YYYY-MM-DD), once the grace days after the disbursement are over.
 * Grace days bear no interest here, so they only move the dates.
 */
export const startDate = (disbursement: string, graceDays: number): string => {
	const [year, month, day] = disbursement.split('-').map(Number);

	return new Date(Date.UTC(year, month - 1, day + graceDays)).toISOString().slice(0, 10);
};

/**
 * Due date of a payment, `number` periods after the start date (YYYY-MM-DD). Monthly dates keep the day
 * of the start date and fall back to the month's last day when it does not exist.
 */
export const dueDate = (start: string, frequency: PaymentFrequency, number: number): Date => {
	const [year, month, day] = start.split('-').map(Number);

	if (frequency !== 'monthly') {
		return new Date(Date.UTC(year, month - 1, day + periodDays[frequency] * number));
	}

	const lastDay = new Date(Date.UTC(year, month + number, 0)).getUTCDate();

	return new Date(Date.UTC(year, month - 1 + number, Math.min(day, lastDay)));
};

/** The figure alone, for the table's cells: "4,616.60". */
export const formatAmount = (cents: number) =>
	(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** "S/ 5,000.00", with a hard space so the symbol never parts from the figure. */
export const formatMoney = (cents: number, symbol: string) => `${symbol}\u00a0${formatAmount(cents)}`;

export const formatDate = (date: Date, locale: 'es' | 'en') =>
	date.toLocaleDateString(locale === 'es' ? 'es-PE' : 'en-GB', {
		day: '2-digit',
		month: locale === 'es' ? '2-digit' : 'short',
		year: 'numeric',
		timeZone: 'UTC',
	});
