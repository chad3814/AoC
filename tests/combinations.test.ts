import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { combos, pick, Tuple } from "../utils/combinations";

function choose(n: number, k: number): number {
    let result = 1;
    for (let i = 0; i < k; i++) {
        result = result * (n - i) / (i + 1);
    }
    return result;
}

function factorial(n: number): number {
    return n <= 1 ? 1 : n * factorial(n - 1);
}

function range(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i + 1);
}

describe("combos", () => {
    it("yields nothing for an empty array", () => {
        assert.deepEqual([...combos([])], []);
    });

    it("yields the single item for a one-item array", () => {
        assert.deepEqual([...combos([7])], [[7]]);
    });

    it("yields every ordered sequence of distinct items, depth-first", () => {
        assert.deepEqual([...combos([1, 2, 3])], [
            [1], [1, 2], [1, 2, 3], [1, 3], [1, 3, 2],
            [2], [2, 1], [2, 1, 3], [2, 3], [2, 3, 1],
            [3], [3, 1], [3, 1, 2], [3, 2], [3, 2, 1],
        ]);
    });

    it("yields n!/(n-k)! sequences of each length k, with no duplicates", () => {
        for (let n = 1; n <= 6; n++) {
            const results = [...combos(range(n))];
            for (let k = 1; k <= n; k++) {
                const ofLength = results.filter((r) => r.length === k);
                assert.equal(ofLength.length, factorial(n) / factorial(n - k), `n=${n} k=${k}`);
            }
            const keys = new Set(results.map((r) => r.join(",")));
            assert.equal(keys.size, results.length, `duplicates for n=${n}`);
        }
    });

    it("never repeats an item within a sequence", () => {
        for (const r of combos(range(5))) {
            assert.equal(new Set(r).size, r.length, `repeated item in [${r}]`);
        }
    });

    it("treats equal values at different positions as distinct items", () => {
        assert.deepEqual([...combos(["a", "a"])], [["a"], ["a", "a"], ["a"], ["a", "a"]]);
    });

    it("does not modify the input array", () => {
        const input = [1, 2, 3];
        void [...combos(input)];
        assert.deepEqual(input, [1, 2, 3]);
    });
});

describe("pick", () => {
    it("picks every unordered pair in input order", () => {
        assert.deepEqual([...pick([1, 2, 3, 4, 5], 2)], [
            [1, 2], [1, 3], [1, 4], [1, 5],
            [2, 3], [2, 4], [2, 5],
            [3, 4], [3, 5],
            [4, 5],
        ]);
    });

    it("picks single items when num is 1", () => {
        assert.deepEqual([...pick(["a", "b", "c"], 1)], [["a"], ["b"], ["c"]]);
    });

    it("yields one empty tuple when num is 0", () => {
        assert.deepEqual([...pick([1, 2, 3], 0)], [[]]);
        assert.deepEqual([...pick([], 0)], [[]]);
    });

    it("yields the whole array once when num equals its length", () => {
        assert.deepEqual([...pick([1, 2, 3], 3)], [[1, 2, 3]]);
    });

    it("yields n choose k unique, in-order tuples of length k", () => {
        for (let n = 0; n <= 7; n++) {
            const arr = range(n);
            for (let k = 0; k <= n; k++) {
                const results = [...pick(arr, k)];
                assert.equal(results.length, choose(n, k), `count for n=${n} k=${k}`);
                const keys = new Set(results.map((r) => r.join(",")));
                assert.equal(keys.size, results.length, `duplicates for n=${n} k=${k}`);
                for (const r of results) {
                    assert.equal(r.length, k);
                    for (let i = 1; i < r.length; i++) {
                        assert.ok(r[i - 1]! < r[i]!, `[${r}] is not in input order`);
                    }
                }
            }
        }
    });

    it("throws when num is larger than the array", () => {
        assert.throws(() => [...pick([1, 2], 3)], /Invalid pick count: 3/);
    });

    // These pass `num` as plain `number`: a negative or fractional literal
    // never matches a tuple length, so Tuple<T, -1> can't be resolved.
    it("throws when num is negative", () => {
        assert.throws(() => [...pick([1, 2], -1 as number)], /Invalid pick count: -1/);
    });

    it("throws when num is not an integer", () => {
        assert.throws(() => [...pick([1, 2, 3], 1.5 as number)], /Invalid pick count: 1.5/);
    });

    it("yields independent arrays that don't share state", () => {
        const input = [1, 2, 3];
        const results = [...pick(input, 2)];
        const first = results[0];
        assert.ok(first);
        first[0] = 99;
        assert.deepEqual(results, [[99, 2], [1, 3], [2, 3]]);
        assert.deepEqual(input, [1, 2, 3]);

        const whole = [...pick(input, 3)][0];
        assert.ok(whole);
        whole[0] = 99;
        assert.deepEqual(input, [1, 2, 3]);
    });

    it("is lazy, so a consumer can stop early", () => {
        const gen = pick(range(1000), 3);
        assert.deepEqual(gen.next().value, [1, 2, 3]);
        assert.deepEqual(gen.next().value, [1, 2, 4]);
    });

    it("types results as fixed-length tuples for a literal num", () => {
        for (const pair of pick(["x", "y", "z"], 2)) {
            // Compile-time check: this assignment fails to type-check unless
            // pick(..., 2) yields [string, string].
            const typed: [string, string] = pair;
            const [first, second] = typed;
            assert.equal(typeof first, "string");
            assert.equal(typeof second, "string");
        }
        const firstWide = [...pick([1, 2, 3], 2 as number)][0];
        assert.ok(firstWide);
        const wide: Tuple<number, number> = firstWide;
        assert.deepEqual(wide, [1, 2]);
    });
});
