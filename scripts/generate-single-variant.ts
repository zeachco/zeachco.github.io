import { launchBrowser } from './browser';
import { PREVIEW_URL, writeVariantFiles } from './variant-pipeline';
import { parseRolesArg } from './variant-combinations';

async function main() {
	const filename = process.argv[3];

	if (!filename) {
		console.error('Usage: bun run scripts/generate-single-variant.ts <roles> <filename>');
		process.exit(1);
	}

	// Unknown roles are an error, not a silent drop: the page drops them, so
	// trusting one would produce a PDF for a different role set than asked.
	const selected = parseRolesArg(process.argv[2] || '');

	const query = selected.length > 0 ? `?roles=${selected.join(',')}` : '';
	const url = `${PREVIEW_URL}/print${query}`;

	console.log(`Generating ${filename}...`);

	const browser = await launchBrowser();
	try {
		await writeVariantFiles(url, filename, browser);
	} finally {
		await browser.close();
	}

	console.log(`✓ ${filename}`);
}

main().catch((error) => {
	console.error(error);
	// Exit non zero: the caller must not treat a missing variant as success.
	process.exit(1);
});
