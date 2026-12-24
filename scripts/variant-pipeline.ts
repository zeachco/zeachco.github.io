// Shared I/O for the CV variant generators: where the preview server lives,
// where variant files go, and how one variant is written (PDF + Markdown
// twin). Both generate-cv-variants.ts and generate-single-variant.ts read
// through here, so the server address and the output naming exist once.
import { mkdir } from 'fs/promises';
import type { Browser } from 'puppeteer';
import { generatePDF } from './pdf-generator';
import { generateMarkdown } from './markdown-generator';

export const PREVIEW_URL = 'http://localhost:4173';

export const VARIANT_OUTPUT_DIR = './build/skills';

/**
 * Refuse filenames that could escape the output directory. The name is
 * interpolated into a path, so separators and parent references are rejected
 * outright instead of being sanitized silently.
 */
export function assertSafeFilename(filename: string): void {
	if (!filename || filename.includes('/') || filename.includes('\\') || filename.includes('..')) {
		throw new Error(`Unsafe variant filename: ${JSON.stringify(filename)}`);
	}
}

/**
 * Write one CV variant: a PDF of `url` plus a Markdown twin built from its
 * HTML. `browser` is optional; when absent, generatePDF launches and closes
 * its own. The page is fetched and checked before anything is written, so a
 * broken page fails loudly instead of leaving a half-written variant behind.
 */
export async function writeVariantFiles(
	url: string,
	filename: string,
	browser?: Browser,
): Promise<void> {
	assertSafeFilename(filename);

	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`Preview server returned ${response.status} for ${url}`);
	}
	const html = await response.text();

	await mkdir(VARIANT_OUTPUT_DIR, { recursive: true });
	await generatePDF(url, `${VARIANT_OUTPUT_DIR}/olivier-rousseau_${filename}.pdf`, browser);
	await generateMarkdown(html, `${VARIANT_OUTPUT_DIR}/olivier-rousseau_${filename}.md`);
}
