import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { gcd } from "../utils/gcd";
import { lcm } from "../utils/lcm";
import { MemoMap, MemoSet, memoize } from "../utils/memoize";

describe("memoize", () => {
    it("caches plain functions", () => {
        let calls = 0;
        const double = memoize<void, [number], number>()((n: number) => {
            calls++;
            return n * 2;
        });
        assert.equal(double(3), 6);
        assert.equal(double(3), 6);
        assert.equal(double(4), 8);
        assert.equal(calls, 2);
    });

    it("works for the memoized utils", () => {
        assert.equal(lcm(4, 6), 12);
        assert.equal(gcd(12, 18), 6);
    });

    it("caches falsy results", () => {
        let calls = 0;
        const zero = memoize<void, [number], number>()((_n: number) => {
            calls++;
            return 0;
        });
        assert.equal(zero(1), 0);
        assert.equal(zero(1), 0);
        assert.equal(calls, 1);
    });

    it("keys only on the first numArg arguments", () => {
        let calls = 0;
        const first = memoize<void, [number, number], number>(1)((a: number, _b: number) => {
            calls++;
            return a;
        });
        assert.equal(first(1, 2), 1);
        assert.equal(first(1, 3), 1);
        assert.equal(calls, 1);
    });

    it("keeps a separate cache for each instance", () => {
        class Scaler {
            calls = 0;
            constructor(private factor: number) {}

            @memoize(1)
            scale(n: number): number {
                this.calls++;
                return n * this.factor;
            }
        }
        const a = new Scaler(2);
        const b = new Scaler(10);
        assert.equal(a.scale(3), 6);
        assert.equal(b.scale(3), 30);
        assert.equal(a.scale(3), 6);
        assert.equal(b.scale(3), 30);
        assert.equal(a.calls, 1);
        assert.equal(b.calls, 1);
    });

    it("keys on toMemo for Memoable arguments", () => {
        let calls = 0;
        const size = memoize<void, [MemoSet<MemoMap<string, number>>], number>()(s => {
            calls++;
            return s.size;
        });
        const m1 = new MemoMap<string, number>([["a", 1]]);
        const m2 = new MemoMap<string, number>([["a", 1]]);
        assert.equal(size(new MemoSet([m1])), 1);
        assert.equal(size(new MemoSet([m2])), 1);
        assert.equal(calls, 1);
        assert.equal(size(new MemoSet()), 0);
        assert.equal(calls, 2);
    });
});
