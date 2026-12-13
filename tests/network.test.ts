import { describe, expect, test } from 'bun:test';
import {
	Level,
	NeuralNetwork,
	appliedRangeErrors,
	clampToRange,
	isSaveShapeValid,
	quantize,
	teachingRate,
	TEACHING_RATE,
} from '../src/lib/sim/network';

describe('clampToRange', () => {
	test('clamps to the default [0, 1] probability range', () => {
		expect(clampToRange(-3)).toBe(0);
		expect(clampToRange(0.5)).toBe(0.5);
		expect(clampToRange(7)).toBe(1);
	});

	test('clamps to a custom range', () => {
		expect(clampToRange(-3, [-10, 10])).toBe(-3);
		expect(clampToRange(42, [-10, 10])).toBe(10);
	});
});

describe('quantize', () => {
	test('rounds to the requested decimals', () => {
		expect(quantize(0.123456, 2)).toBe(0.12);
		expect(quantize(0.126, 2)).toBe(0.13);
		expect(quantize(-0.126, 2)).toBe(-0.13);
	});

	test('defaults to 3 decimals (the storage precision)', () => {
		expect(quantize(1.23456)).toBe(1.235);
	});
});

describe('appliedRangeErrors', () => {
	test('error is clamped output minus clamped target', () => {
		const { errors, loss } = appliedRangeErrors([0.8, -2], [1, 0]);
		// clamp(0.8)=0.8 vs clamp(1)=1 -> -0.2 ; clamp(-2)=0 vs 0 -> 0
		expect(errors[0]).toBeCloseTo(-0.2);
		expect(errors[1]).toBe(0);
		expect(loss).toBeCloseTo(0.04);
	});

	test('treats a missing target as 0', () => {
		// the `?? 0` in the source only guards nullish entries, so the target
		// array must exist; a short array reads as undefined there.
		const { errors } = appliedRangeErrors([0.5], [undefined as unknown as number]);
		expect(errors[0]).toBeCloseTo(0.5);
	});

	test('values that differ only past the bound are equivalent', () => {
		const a = appliedRangeErrors([5], [3]);
		const b = appliedRangeErrors([2], [1]);
		expect(a.loss).toBe(b.loss);
	});
});

describe('teachingRate', () => {
	test('starts at four times the base rate', () => {
		expect(teachingRate(0)).toBe(TEACHING_RATE * 4);
		expect(teachingRate(-5)).toBe(TEACHING_RATE * 4);
		expect(teachingRate(NaN)).toBe(TEACHING_RATE * 4);
	});

	test('settles back to the base rate after TEACHING_FRAMES steps', () => {
		expect(teachingRate(10_000)).toBeCloseTo(TEACHING_RATE);
		expect(teachingRate(50_000)).toBeCloseTo(TEACHING_RATE);
	});

	test('decays monotonically between the two ends', () => {
		const early = teachingRate(100);
		const mid = teachingRate(5_000);
		const late = teachingRate(9_000);
		expect(early).toBeGreaterThan(mid);
		expect(mid).toBeGreaterThan(late);
		expect(late).toBeGreaterThan(TEACHING_RATE);
	});
});

describe('NeuralNetwork', () => {
	test('rejects fewer inputs than outputs', () => {
		expect(() => new NeuralNetwork(2, 5)).toThrow();
	});

	test('rejects layerSizes that do not match the ends', () => {
		expect(() => new NeuralNetwork(4, 2, [4, 3, 3])).toThrow();
		expect(() => new NeuralNetwork(4, 2, [3, 2])).toThrow();
	});

	test('builds one level per layerSizes gap', () => {
		const net = new NeuralNetwork(4, 2, [4, 3, 2]);
		expect(net.levels).toHaveLength(2);
		expect(net.inputCount).toBe(4);
		expect(net.outputCount).toBe(2);
	});

	test('process returns one output per output node', () => {
		const net = new NeuralNetwork(4, 2, [4, 3, 2]);
		const outputs = net.process([1, 0.5, 0, -1]);
		expect(outputs).toHaveLength(2);
		for (const value of outputs) expect(Number.isFinite(value)).toBe(true);
	});

	test('training lowers the loss on a learnable pair', () => {
		const inputs = [1, 0.2, -0.5, 0.8];
		// deterministic: pin the random weights (the constructor randomizes them)
		// so the test never depends on luck. 0.9 makes rand(-1, 1) yield 0.8:
		// non-zero, because all-zero weights would freeze every gradient.
		const random = Math.random;
		Math.random = () => 0.9;
		let net: NeuralNetwork;
		let first: number;
		try {
			net = new NeuralNetwork(4, 2, [4, 4, 2]);
			first = net.train(inputs, [1, 0], 0.5);
		} finally {
			Math.random = random;
		}
		let last = first;
		for (let i = 0; i < 300; i++) last = net.train(inputs, [1, 0], 0.5);
		expect(last).toBeLessThan(first);
		// and the outputs moved toward their targets (1 and 0)
		const [out0, out1] = net.process(inputs);
		expect(out0).toBeGreaterThan(0.5);
		expect(Math.abs(out1)).toBeLessThan(0.5);
	});

	test('zero inputs produce zero gradient on that row (no NaN poisoning)', () => {
		const net = new NeuralNetwork(3, 1, [3, 1]);
		net.train([0, 0, 0], [1], 1);
		for (const level of net.levels) {
			for (const row of level.weights) {
				for (const weight of row) expect(Number.isFinite(weight)).toBe(true);
			}
		}
	});

	test('toSave/hydrate round-trips the shape and the version', () => {
		const net = new NeuralNetwork(4, 2, [4, 3, 2]);
		net.version = 7;
		net.score = 42;
		const saved = net.toSave();
		expect(isSaveShapeValid(saved, [4, 3, 2])).toBe(true);
		const restored = NeuralNetwork.hydrate(saved);
		expect(restored.version).toBe(7);
		expect(restored.score).toBe(42);
		expect(restored.process([1, 0.5, 0, -1])).toHaveLength(2);
	});

	test('isSaveShapeValid rejects wrong shapes and junk', () => {
		expect(isSaveShapeValid(null, [4, 2])).toBe(false);
		expect(isSaveShapeValid({ levels: [] }, [4, 2])).toBe(false);
		expect(isSaveShapeValid({ levels: [{ weights: [[1, 2]] }] }, [4, 2])).toBe(false);
		// row of the wrong width
		expect(isSaveShapeValid({ levels: [{ weights: [[1, 2, 3]] }] }, [4, 2])).toBe(false);
	});
});

describe('Level.feedForward', () => {
	test('computes the weighted sum per output', () => {
		const level = new Level(2, 1);
		level.weights[0][0] = 2;
		level.weights[1][0] = -0.5;
		expect(Level.feedForward([1, 3], level)[0]).toBeCloseTo(2 * 1 + -0.5 * 3);
	});

	test('a zero input contributes nothing', () => {
		const level = new Level(2, 1);
		level.weights[0][0] = 100;
		level.weights[1][0] = 1;
		expect(Level.feedForward([0, 1], level)[0]).toBeCloseTo(1);
	});
});
