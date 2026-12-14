import { describe, expect, test } from 'bun:test';
import {
	generateCombinations,
	parseRolesArg,
	roles,
	variantToFilename,
} from '../scripts/variant-combinations';

describe('generateCombinations', () => {
	test('produces every non-empty subset of the roles, plus the empty one', () => {
		const combinations = generateCombinations();
		// 2^n subsets, the first one being the empty "all roles" variant
		expect(combinations).toHaveLength(2 ** roles.length);
		expect(combinations[0]).toEqual([]);
	});

	test('each combination holds distinct known roles in alphabetical order', () => {
		for (const combination of generateCombinations()) {
			expect(new Set(combination).size).toBe(combination.length);
			for (const role of combination) {
				expect(roles).toContain(role);
			}
			expect(combination).toEqual([...combination].sort());
		}
	});

	test('no two combinations are equal', () => {
		const keys = generateCombinations().map((c) => c.join(','));
		expect(new Set(keys).size).toBe(keys.length);
	});
});

describe('parseRolesArg', () => {
	test('an empty argument means all roles', () => {
		expect(parseRolesArg('')).toEqual([]);
	});

	test('returns the known roles in the canonical order, not the input order', () => {
		expect(parseRolesArg('backend,frontend')).toEqual(['frontend', 'backend']);
	});

	test('drops empty entries from a trailing or doubled comma', () => {
		expect(parseRolesArg('frontend,')).toEqual(['frontend']);
		expect(parseRolesArg('frontend,,backend')).toEqual(['frontend', 'backend']);
	});

	test('rejects an unknown role instead of dropping it silently', () => {
		expect(() => parseRolesArg('frontend,data')).toThrow(/Unknown role\(s\): data/);
	});

	test('every known role parses on its own', () => {
		for (const role of roles) {
			expect(parseRolesArg(role)).toEqual([role]);
		}
	});
});

describe('variantToFilename', () => {
	test('the empty variant is "all"', () => {
		expect(variantToFilename([])).toBe('all');
	});

	test('roles join with a dash', () => {
		expect(variantToFilename(['backend', 'frontend'])).toBe('backend-frontend');
		expect(variantToFilename(['frontend'])).toBe('frontend');
	});
});
