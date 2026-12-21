import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	createSchedule,
	dueDate,
	formatDate,
	formatMoney,
	monthlyRate,
	startDate,
	type CreditTerms,
	type PaymentFrequency,
	type PaymentMethod,
} from '../src/scripts/payment-schedule.ts';

const example: CreditTerms = {
	amount: 500_000,
	rate: 36,
	installments: 12,
	frequency: 'monthly',
	method: 'french',
};

test('sistema francés: la cuota coincide con la fórmula y el interés baja', () => {
	const schedule = createSchedule(example);

	// 36 % en 12 cuotas es 3 % por cuota: 5000 × 0.03 / (1 − 1.03^−12) = 502.31
	assert.equal(schedule.payment, 50_231);
	assert.deepEqual(schedule.rows[0], {
		number: 1,
		payment: 50_231,
		principal: 35_231,
		interest: 15_000,
		balance: 464_769,
	});
	schedule.rows.slice(1).forEach((row, index) => assert.ok(row.interest < schedule.rows[index].interest));
});

test('partes iguales: capital e interés se reparten por igual', () => {
	const schedule = createSchedule({ ...example, method: 'equal' });

	// Interés 5000 × 36 % = 1800, 150 por cuota. Capital 416.66 y la última recoge los céntimos.
	assert.equal(schedule.totalInterest, 180_000);
	assert.equal(schedule.payment, 56_666);
	assert.ok(schedule.rows.every((row) => row.interest === 15_000));
	assert.equal(schedule.rows.at(-1)?.payment, 56_674);
});

test('la tasa mensual sale de la tasa del crédito según las cuotas que caben en un mes', () => {
	assert.equal(monthlyRate({ rate: 18, installments: 12, frequency: 'monthly' }), 1.5);
	assert.equal(monthlyRate({ rate: 20, installments: 8, frequency: 'biweekly' }), 5);
	assert.equal(monthlyRate({ rate: 12, installments: 16, frequency: 'weekly' }), 3);
	assert.equal(monthlyRate({ rate: 25, installments: 6, frequency: 'weekly' }), 16.67);
	assert.equal(monthlyRate({ rate: 15.5, installments: 4, frequency: 'monthly' }), 3.88);
});

test('la frecuencia cambia las fechas y la tasa mensual, no lo que se paga', () => {
	assert.deepEqual(createSchedule({ ...example, frequency: 'weekly' }), createSchedule(example));
});

test('sin interés, ambos métodos cobran solo el capital', () => {
	for (const method of ['french', 'equal'] as const) {
		const schedule = createSchedule({ ...example, rate: 0, method });
		assert.equal(schedule.totalInterest, 0);
		assert.equal(schedule.total, 500_000);
	}
});

test('en todo el rango del formulario el cronograma cuadra al céntimo', () => {
	const amounts = [50_000, 50_001, 123_457, 500_000, 50_000_000];
	const rates = [0, 0.01, 1.15, 18, 77.77, 100];
	const frequencies: PaymentFrequency[] = ['monthly', 'biweekly', 'weekly'];
	const methods: PaymentMethod[] = ['french', 'equal'];

	for (const amount of amounts)
		for (const rate of rates)
			for (const frequency of frequencies)
				for (const method of methods)
					for (let installments = 1; installments <= 60; installments += 1) {
						const { rows, total, totalInterest } = createSchedule({ amount, rate, frequency, method, installments });
						const label = JSON.stringify({ amount, rate, frequency, method, installments });
						const sum = (key: 'payment' | 'principal' | 'interest') => rows.reduce((acc, row) => acc + row[key], 0);

						assert.equal(rows.length, installments, label);
						assert.equal(sum('principal'), amount, label);
						assert.equal(sum('interest'), totalInterest, label);
						assert.equal(sum('payment'), total, label);
						assert.equal(rows.at(-1)?.balance, 0, label);
						assert.ok(rows.every((row) => row.principal > 0 && row.interest >= 0 && row.balance >= 0), label);
					}
});

test('las fechas mensuales conservan el día y respetan el fin de mes', () => {
	const dates = [1, 2, 3, 12].map((number) => dueDate('2027-01-31', 'monthly', number).toISOString().slice(0, 10));

	assert.deepEqual(dates, ['2027-02-28', '2027-03-31', '2027-04-30', '2028-01-31']);
	assert.equal(dueDate('2027-12-20', 'biweekly', 1).toISOString().slice(0, 10), '2028-01-03');
	assert.equal(dueDate('2026-12-28', 'weekly', 2).toISOString().slice(0, 10), '2027-01-11');
});

test('los días de gracia corren la fecha de inicio y con ella los vencimientos', () => {
	assert.equal(startDate('2026-12-21', 0), '2026-12-21');
	assert.equal(startDate('2026-12-21', 15), '2027-01-05');
	assert.equal(startDate('2028-02-20', 10), '2028-03-01');
	assert.equal(dueDate(startDate('2026-12-21', 15), 'monthly', 1).toISOString().slice(0, 10), '2027-02-05');
});

test('los importes y las fechas salen con el formato de cada idioma', () => {
	assert.equal(formatMoney(1_234_567, 'S/'), 'S/\u00a012,345.67');
	assert.equal(formatDate(new Date(Date.UTC(2027, 0, 5)), 'es'), '05/01/2027');
	assert.equal(formatDate(new Date(Date.UTC(2027, 0, 5)), 'en'), '05 Jan 2027');
});
