import { describe, expect, test } from 'bun:test';

// bun test runs without a DOM. FeatureState.hover checks `target instanceof
// Element`, so a minimal stub is enough: the tests only pass null or plain
// objects, never real elements.
if (typeof globalThis.Element === 'undefined') {
	class ElementStub {}
	(globalThis as { Element?: unknown }).Element = ElementStub;
}

import {
	FeatureState,
	INPUT_COUNT,
	INPUT_NAMES,
	OUTPUT_COUNT,
	PAGES,
	WINDOW_MS,
} from '../src/lib/sim/features';

describe('FeatureState', () => {
	test('the feature vector has exactly INPUT_COUNT values, all in [0, 1]', () => {
		const state = new FeatureState('/');
		const now = Date.now();
		const features = state.features(now);
		expect(features).toHaveLength(INPUT_COUNT);
		expect(INPUT_NAMES).toHaveLength(INPUT_COUNT);
		for (const value of features) {
			expect(value).toBeGreaterThanOrEqual(0);
			expect(value).toBeLessThanOrEqual(1);
		}
	});

	test('a fresh state on the home page is mostly idle', () => {
		const state = new FeatureState('/');
		const now = Date.now();
		const features = state.features(now);
		// no actions yet: every rate is zero, home one-hot is set
		expect(features[0]).toBe(0); // hoverRate
		expect(features[4]).toBe(0); // clickRate
		const homeIndex = INPUT_NAMES.indexOf('pageHome');
		expect(features[homeIndex]).toBe(1);
		const cvIndex = INPUT_NAMES.indexOf('pageCv');
		expect(features[cvIndex]).toBe(0);
	});

	test('one-hot follows the current route only', () => {
		const state = new FeatureState('/skills');
		const now = Date.now();
		state.nav(now, '/cv');
		const features = state.features(now);
		const oneHot: Array<[string, typeof INPUT_NAMES[number]]> = [
			['/', 'pageHome'],
			['/about', 'pageAbout'],
			['/companies', 'pageCompanies'],
			['/cv', 'pageCv'],
			['/projects', 'pageProjects'],
			['/skills', 'pageSkills'],
			['/trainings', 'pageTrainings'],
		];
		expect(oneHot.map(([page]) => page)).toEqual([...PAGES]);
		for (const [page, name] of oneHot) {
			expect(features[INPUT_NAMES.indexOf(name)]).toBe(page === '/cv' ? 1 : 0);
		}
	});

	test('nav ignores a path that did not change', () => {
		const state = new FeatureState('/about');
		const now = Date.now();
		state.nav(now, '/about');
		state.nav(now + 10, '/about');
		// navRate stays 0 with no real navigation
		expect(state.features(now + 10)[INPUT_NAMES.indexOf('navRate')]).toBe(0);
	});

	test('clicks and hovers raise their rates within the window', () => {
		const state = new FeatureState('/');
		const now = Date.now();
		state.click(now);
		state.hover(now, null);
		const features = state.features(now);
		expect(features[INPUT_NAMES.indexOf('clickRate')]).toBeGreaterThan(0);
		expect(features[INPUT_NAMES.indexOf('hoverRate')]).toBeGreaterThan(0);
	});

	test('actions older than the window are pruned from the rates', () => {
		const state = new FeatureState('/');
		const old = Date.now() - WINDOW_MS - 1000;
		state.click(old);
		state.hover(old, null);
		const features = state.features(Date.now());
		expect(features[INPUT_NAMES.indexOf('clickRate')]).toBe(0);
		expect(features[INPUT_NAMES.indexOf('hoverRate')]).toBe(0);
	});

	test('scrollDepth keeps the furthest fraction reached', () => {
		const state = new FeatureState('/');
		state.setScrollDepth(0.3);
		state.setScrollDepth(0.8);
		state.setScrollDepth(0.1);
		expect(state.features(Date.now())[INPUT_NAMES.indexOf('scrollDepth')]).toBeCloseTo(0.8);
	});

	test('secondsOnSite grows with time', () => {
		const state = new FeatureState('/');
		const now = Date.now();
		expect(state.secondsOnSite(now + 30_000)).toBeCloseTo(30);
	});

	test('the vector stays valid after heavy mixed activity', () => {
		const state = new FeatureState('/');
		let now = Date.now();
		for (let i = 0; i < 500; i++) {
			now += 100;
			state.hover(now, null);
			state.click(now);
			state.scroll(now, 120);
			state.mouseMove(now, i % 800, (i * 7) % 600);
			state.select(now, 12);
			if (i % 50 === 0) state.nav(now, PAGES[(i / 50) % PAGES.length]);
		}
		const features = state.features(now);
		expect(features).toHaveLength(INPUT_COUNT);
		for (const value of features) {
			expect(Number.isFinite(value)).toBe(true);
			expect(value).toBeGreaterThanOrEqual(0);
			expect(value).toBeLessThanOrEqual(1);
		}
	});
});

describe('output contract', () => {
	test('the simulation outputs match the documented names and count', async () => {
		const { OUTPUT_NAMES, LAYER_SIZES } = await import('../src/lib/sim/features');
		expect(OUTPUT_NAMES).toHaveLength(OUTPUT_COUNT);
		expect(OUTPUT_NAMES).toEqual(['stay10', 'stay30', 'stay60', 'cvClick', 'linkClick']);
		expect(LAYER_SIZES[0]).toBe(INPUT_COUNT);
		expect(LAYER_SIZES[LAYER_SIZES.length - 1]).toBe(OUTPUT_COUNT);
	});
});
