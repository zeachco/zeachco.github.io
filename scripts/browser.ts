// One canonical way to launch Chromium for every generation script:
// headless, sandbox flags off (CI runners and containers have no user
// namespaces), and /dev/shm usage disabled so Chrome does not run out of
// shared memory in CI. Call sites used to inline this block and drifted;
// they all read it from here now.
import puppeteer, { type Browser } from 'puppeteer';

export async function launchBrowser(): Promise<Browser> {
	return puppeteer.launch({
		headless: true,
		args: [
			'--no-sandbox',
			'--disable-setuid-sandbox',
			'--disable-dev-shm-usage', // Important for CI
		],
	});
}
