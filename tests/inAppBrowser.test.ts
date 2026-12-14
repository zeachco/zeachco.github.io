import { afterAll, describe, expect, test } from 'bun:test';
import { isInAppBrowser } from '../src/lib/utilities/inAppBrowser';

// isInAppBrowser reads navigator.userAgent. Bun ships a navigator global, so
// the tests swap it for a stub and restore the original afterwards.
const originalNavigator = globalThis.navigator;

function withUserAgent(ua: string, fn: () => void): void {
	Object.defineProperty(globalThis, 'navigator', {
		value: { userAgent: ua },
		configurable: true,
		writable: true,
	});
	try {
		fn();
	} finally {
		Object.defineProperty(globalThis, 'navigator', {
			value: originalNavigator,
			configurable: true,
			writable: true,
		});
	}
}

afterAll(() => {
	Object.defineProperty(globalThis, 'navigator', {
		value: originalNavigator,
		configurable: true,
		writable: true,
	});
});

describe('isInAppBrowser', () => {
	test('a standalone desktop browser is not in-app', () => {
		withUserAgent(
			'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 ' +
				'(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
			() => {
				expect(isInAppBrowser()).toBe(false);
			},
		);
	});

	test('a standalone iOS Safari is not in-app', () => {
		withUserAgent(
			'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) ' +
				'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
			() => {
				expect(isInAppBrowser()).toBe(false);
			},
		);
	});

	test('a Facebook webview is in-app', () => {
		withUserAgent(
			'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) ' +
				'AppleWebKit/605.1.15 (KHTML, like Gecko) FBAV/512.0.0.16.71 Mobile/15E148',
			() => {
				expect(isInAppBrowser()).toBe(true);
			},
		);
	});

	test('an Android custom tab (; wv) is in-app', () => {
		withUserAgent(
			'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 ' +
				'(KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36; wv)',
			() => {
				expect(isInAppBrowser()).toBe(true);
			},
		);
	});

	test('an iOS WKWebView keeps Mobile/ but drops Version/', () => {
		withUserAgent(
			'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) ' +
				'AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
			() => {
				expect(isInAppBrowser()).toBe(true);
			},
		);
	});
});
