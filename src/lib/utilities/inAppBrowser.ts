/**
 * Detects in-app browsers: webviews embedded in social apps (Facebook,
 * LinkedIn, Instagram, ...) instead of standalone browsers. The site's
 * animated background is heavy to run inside them, so it defaults off there.
 */
const IN_APP_BROWSER_MARKERS: RegExp[] = [
	/FBAN|FBAV/i, // Facebook
	/LinkedIn/i, // LinkedIn
	/Instagram/i, // Instagram
	/WhatsApp/i, // WhatsApp
	/Telegram/i, // Telegram
	/Twitter/i, // Twitter / X
	/Slack/i, // Slack
	/MSTeams|TeamsToWebView/i, // Microsoft Teams
	/; wv\)/, // Android webview (custom tabs, other apps)
];

/**
 * iOS in-app browsers (WKWebView) keep the iOS build token ("Mobile/...")
 * but drop the standalone-browser token ("Version/...").
 */
function isIosInAppBrowser(ua: string): boolean {
	return /Mobile\/[\dA-Z]/.test(ua) && !/Version\/[\d.]+/.test(ua);
}

/**
 * True when the page runs inside an app's embedded browser (Facebook,
 * LinkedIn, ...) instead of a standalone browser.
 */
export function isInAppBrowser(): boolean {
	if (typeof navigator === 'undefined') return false;
	const ua = navigator.userAgent;
	return IN_APP_BROWSER_MARKERS.some((marker) => marker.test(ua)) || isIosInAppBrowser(ua);
}
