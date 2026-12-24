import { describe, expect, test } from 'bun:test';
import { assertSafeFilename } from '../scripts/variant-pipeline';

describe('assertSafeFilename', () => {
	test('accepts the names the variant generator produces', () => {
		expect(() => assertSafeFilename('all')).not.toThrow();
		expect(() => assertSafeFilename('frontend-backend')).not.toThrow();
		expect(() => assertSafeFilename('management-techlead')).not.toThrow();
	});

	test('rejects path separators', () => {
		expect(() => assertSafeFilename('../evil')).toThrow();
		expect(() => assertSafeFilename('sub/name')).toThrow();
		expect(() => assertSafeFilename('sub\\name')).toThrow();
		expect(() => assertSafeFilename('/absolute')).toThrow();
	});

	test('rejects parent references and empty names', () => {
		expect(() => assertSafeFilename('..')).toThrow();
		expect(() => assertSafeFilename('front..end')).toThrow();
		expect(() => assertSafeFilename('')).toThrow();
	});
});
