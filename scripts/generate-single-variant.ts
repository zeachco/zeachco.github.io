import { generatePDF } from './pdf-generator';
import { generateMarkdown } from './markdown-generator';
import { mkdir } from 'fs/promises';
import { parseRolesArg } from './variant-combinations';

const SERVER_URL = 'http://localhost:4173';

async function main() {
	const filename = process.argv[3];

	if (!filename) {
		console.error('Usage: bun run scripts/generate-single-variant.ts <roles> <filename>');
		process.exit(1);
	}

	// Unknown roles are an error, not a silent drop: the page drops them, so
	// trusting one would produce a PDF for a different role set than asked.
	const selected = parseRolesArg(process.argv[2] || '');

	// Create output directory
	await mkdir('./build/skills', { recursive: true });

	const query = selected.length > 0 ? `?roles=${selected.join(',')}` : '';
	const url = `${SERVER_URL}/print${query}`;

	console.log(`Generating ${filename}...`);

	// Generate PDF
	await generatePDF(url, `./build/skills/olivier-rousseau_${filename}.pdf`);

	// Fetch HTML for Markdown generation
	const response = await fetch(url);
	const html = await response.text();

	// Generate Markdown
	await generateMarkdown(html, `./build/skills/olivier-rousseau_${filename}.md`);

	console.log(`✓ ${filename}`);
}

main().catch((error) => {
	console.error(error);
	// Exit non zero: the caller must not treat a missing variant as success.
	process.exit(1);
});
