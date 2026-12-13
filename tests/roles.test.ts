import { describe, expect, test } from 'bun:test';
import { isRole, parseRolesJson, parseRolesParam } from '../src/lib/utilities/roles';

describe('isRole', () => {
	test('accepts every known role', () => {
		for (const role of ['frontend', 'backend', 'techlead', 'management']) {
			expect(isRole(role)).toBe(true);
		}
	});

	test('rejects unknown strings and non-strings', () => {
		expect(isRole('devops')).toBe(false);
		expect(isRole('')).toBe(false);
		expect(isRole('Frontend')).toBe(false);
		expect(isRole(null)).toBe(false);
		expect(isRole(undefined)).toBe(false);
		expect(isRole(42)).toBe(false);
		expect(isRole({})).toBe(false);
	});
});

describe('parseRolesParam', () => {
	test('parses a comma-separated list', () => {
		expect(parseRolesParam('frontend,backend')).toEqual(['frontend', 'backend']);
	});

	test('drops unknown entries instead of trusting them', () => {
		expect(parseRolesParam('frontend,devops,management')).toEqual(['frontend', 'management']);
	});

	test('returns an empty list for null, empty, or all-unknown input', () => {
		expect(parseRolesParam(null)).toEqual([]);
		expect(parseRolesParam('')).toEqual([]);
		expect(parseRolesParam('devops')).toEqual([]);
	});

	test('does not mutate or duplicate silently: order follows the input', () => {
		expect(parseRolesParam('management,frontend')).toEqual(['management', 'frontend']);
	});
});

describe('parseRolesJson', () => {
	test('parses a stored JSON array of known roles', () => {
		expect(parseRolesJson('["frontend","techlead"]')).toEqual(['frontend', 'techlead']);
	});

	test('filters unknown entries out of a stored array', () => {
		expect(parseRolesJson('["frontend","hacker"]')).toEqual(['frontend']);
	});

	test('returns an empty list for anything that is not a JSON array', () => {
		expect(parseRolesJson(null)).toEqual([]);
		expect(parseRolesJson('')).toEqual([]);
		expect(parseRolesJson('not json')).toEqual([]);
		expect(parseRolesJson('{"frontend":true}')).toEqual([]);
		expect(parseRolesJson('"frontend"')).toEqual([]);
		expect(parseRolesJson('42')).toEqual([]);
	});
});
