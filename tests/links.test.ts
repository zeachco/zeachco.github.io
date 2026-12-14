import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Reverse tabnabbing: a link opened with target="_blank" hands the new tab a
// reference to window.opener, and that page can navigate this tab wherever it
// wants. rel="noopener" (or "noreferrer") cuts the reference. This test scans
// every Svelte file so a new link cannot ship without the attribute.

function collectSvelteFiles(dir: string): string[] {
	const out: string[] = [];
	for (const entry of readdirSync(dir)) {
		const path = join(dir, entry);
		if (statSync(path).isDirectory()) out.push(...collectSvelteFiles(path));
		else if (entry.endsWith('.svelte')) out.push(path);
	}
	return out;
}

const HERE = fileURLToPath(new URL('.', import.meta.url));
const SRC = join(HERE, '..', 'src');
const files = collectSvelteFiles(SRC);

// Matches one opening <a ...> tag that contains target="_blank".
const BLANK_ANCHOR = /<a\b[^>]*target=["']_blank["'][^>]*>/g;

describe('external links', () => {
	test('there are Svelte files to scan (guard against a broken walk)', () => {
		expect(files.length).toBeGreaterThan(0);
	});

	test('every target="_blank" anchor has rel with noopener or noreferrer', () => {
		const offenders: string[] = [];
		for (const file of files) {
			const source = readFileSync(file, 'utf8');
			for (const tag of source.match(BLANK_ANCHOR) ?? []) {
				const rel = tag.match(/rel=["']([^"']*)["']/i)?.[1] ?? '';
				const tokens = rel.toLowerCase().split(/\s+/);
				if (!tokens.includes('noopener') && !tokens.includes('noreferrer')) {
					offenders.push(`${file}: ${tag.trim()}`);
				}
			}
		}
		expect(offenders).toEqual([]);
	});
});
