// Minimal declarations for the parts of `bun:test` the suite uses, and for
// the `Bun` global the scripts use.
//
// The official @types/bun needs TypeScript 5 syntax, and this project is
// pinned to TypeScript 4.8 (the svelte-check 2.7 / eslint 8 stack). Bun runs
// the tests natively and does not need these types; they exist so
// `bun run check` (svelte-check) can type the test files — and, through the
// test imports, the scripts they reach.
declare const Bun: {
	write(path: string | URL, data: string | Uint8Array): Promise<number>;
};

declare module 'bun:test' {
	export function describe(name: string, fn: () => void): void;
	export function test(name: string, fn: () => void | Promise<void>): void;
	export function afterAll(fn: () => void): void;
	export const expect: {
		(value: unknown): {
			toBe(expected: unknown): void;
			toEqual(expected: unknown): void;
			toHaveLength(expected: number): void;
			toBeGreaterThan(expected: number): void;
			toBeLessThan(expected: number): void;
			toBeGreaterThanOrEqual(expected: number): void;
			toBeLessThanOrEqual(expected: number): void;
			toBeCloseTo(expected: number, precision?: number): void;
			toContain(expected: unknown): void;
			/** the real bun:test also accepts an expected message, string, or regex */
			toThrow(expected?: unknown): void;
			not: {
				toBe(expected: unknown): void;
				toEqual(expected: unknown): void;
				toThrow(): void;
			};
		};
	};
}
