/**
 * Normalizes text by removing accents and converting to lowercase
 * @param text The text to normalize
 * @returns Normalized text without accents and in lowercase
 */
export function normalizeText(text: string): string {
	return text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase();
}

// The product landing page. Every Yenom mention on the site links here.
const YENOM_URL = 'https://yenom.ca/';

/**
 * Links every "Yenom" mention in a plain-text note to the product landing
 * page. Notes are trusted static data; the text is HTML-escaped first, so
 * only the link markup is injected.
 */
export function linkifyYenom(text: string): string {
	const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	return escaped.replace(
		/\bYenom\b/g,
		`<a href="${YENOM_URL}" target="_blank" rel="noopener">Yenom</a>`,
	);
}
