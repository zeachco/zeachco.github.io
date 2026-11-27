import adapterGhpages from 'svelte-adapter-ghpages';
import preprocess from 'svelte-preprocess';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://github.com/sveltejs/svelte-preprocess
	// for more information about preprocessors
	preprocess: preprocess(),

	kit: {
		adapter: adapterGhpages({
			// default options are shown
			pages: 'build',
			assets: 'build',
			fallback: null,
		}),
		// The site links to apps deployed on the same domain by other
		// processes (e.g. /pruhs), which are not routes of this app. Crawling
		// would treat those links as internal and fail the build on 404.
		// Every page opts into prerendering explicitly, so nothing is lost.
		prerender: {
			crawl: false,
		},
	},
};

export default config;
