import { describe, expect, test } from 'bun:test';
import { formatDuration, sortByKey } from '../src/lib/utilities/date';
import { normalizeText } from '../src/lib/utilities/text';

describe('formatDuration', () => {
	test('formats whole years and months', () => {
		const start = new Date(2020, 0, 15);
		expect(formatDuration(start, new Date(2022, 3, 15))).toBe('2 years and 3 months');
	});

	test('uses the singular for one year or one month', () => {
		const start = new Date(2020, 0, 1);
		expect(formatDuration(start, new Date(2021, 0, 1))).toBe('1 year');
		expect(formatDuration(start, new Date(2020, 1, 1))).toBe('1 month');
	});

	test('reports less than a month below one month', () => {
		expect(formatDuration(new Date(2020, 0, 1), new Date(2020, 0, 20))).toBe('less than a month');
	});

	test('does not crash when the end is before the start', () => {
		expect(() => formatDuration(new Date(2021, 0, 1), new Date(2020, 0, 1))).not.toThrow();
	});
});

interface Dated {
	name: string;
	start?: Date;
}

describe('sortByKey', () => {
	const list: Dated[] = [
		{ name: 'missing' },
		{ name: 'old', start: new Date(2015, 0, 1) },
		{ name: 'new', start: new Date(2020, 0, 1) },
	];

	test('sorts newest first without mutating the input', () => {
		// the default fallback is "now", so a missing date sorts first
		const sorted = sortByKey('start', list);
		expect(sorted.map((x) => x.name)).toEqual(['missing', 'new', 'old']);
		expect(list.map((x) => x.name)).toEqual(['missing', 'old', 'new']);
	});

	test('a custom fallback date places the gap entries where asked', () => {
		const sorted = sortByKey('start', list, new Date(2000, 0, 1));
		expect(sorted.map((x) => x.name)).toEqual(['new', 'old', 'missing']);
	});
});

describe('normalizeText', () => {
	test('lowercases and strips accents', () => {
		expect(normalizeText('Montréal')).toBe('montreal');
		expect(normalizeText('Éducation')).toBe('education');
	});

	test('leaves plain ASCII alone apart from casing', () => {
		expect(normalizeText('Kubernetes')).toBe('kubernetes');
	});

	test('strips every accent in the combining range', () => {
		expect(normalizeText('naïve café')).toBe('naive cafe');
	});
});
