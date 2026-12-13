import { describe, expect, test } from 'bun:test';
import { generateCombinations, roles, variantToFilename } from '../scripts/variant-combinations';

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

describe('variantToFilename', () => {
	test('the empty variant is "all"', () => {
		expect(variantToFilename([])).toBe('all');
	});

	test('roles join with a dash', () => {
		expect(variantToFilename(['backend', 'frontend'])).toBe('backend-frontend');
		expect(variantToFilename(['frontend'])).toBe('frontend');
	});
});
