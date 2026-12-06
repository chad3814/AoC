import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DefaultMap, NumericDefaultMap } from "../utils/default-map";
import { gcd, lcm } from "../utils/factors";
import { LinkedList } from "../utils/list-class";

describe("DefaultMap", () => {
    it("returns the default for missing keys", () => {
        const map = new DefaultMap<string, number>(7, [["a", 1]]);
        assert.equal(map.get("a"), 1);
        assert.equal(map.get("b"), 7);
        assert.equal(map.has("b"), false);
    });

    it("prints its entries with toString", () => {
        const map = new DefaultMap<string, number>(0, [["a", 1], ["b", 2]]);
        assert.equal(map.toString(), "  a => 1\n  b => 2");
        assert.equal(`${map}`, "  a => 1\n  b => 2");
    });

    it("prints an empty string when empty", () => {
        assert.equal(String(new DefaultMap<string, number>(0)), "");
    });
});

describe("NumericDefaultMap", () => {
    it("defaults to 0 and counts up and down", () => {
        const map = new NumericDefaultMap<string>();
        assert.equal(map.defaultValue, 0);
        map.increment("a");
        map.increment("a");
        map.decrement("b");
        assert.equal(map.get("a"), 2);
        assert.equal(map.get("b"), -1);
        assert.equal(map.get("c"), 0);
    });
});

describe("LinkedList.insertAfter", () => {
    it("inserts in the middle", () => {
        const list = new LinkedList<number>([1, 3]);
        const node = list.insertAfter(list.head!, 2);
        assert.equal(node.value, 2);
        assert.deepEqual([...list.values()], [1, 2, 3]);
        assert.equal(list.length, 3);
        assert.equal(node.prev, list.head);
        assert.equal(node.next, list.tail);
    });

    it("updates the tail when inserting after it", () => {
        const list = new LinkedList<number>([1, 2]);
        const node = list.insertAfter(list.tail!, 3);
        assert.equal(list.tail, node);
        assert.deepEqual([...list.values()], [1, 2, 3]);
    });
});

describe("gcd", () => {
    it("finds the greatest common divisor of a list", () => {
        assert.equal(gcd([12, 18, 24]), 6);
        assert.equal(gcd([7]), 7);
    });

    it("throws on an empty list", () => {
        assert.throws(() => gcd([]), /gcd of an empty list/);
    });
});

describe("lcm", () => {
    it("finds the least common multiple of a list", () => {
        assert.equal(lcm([4, 6, 10]), 60);
        assert.equal(lcm([7]), 7);
    });

    it("throws on an empty list", () => {
        assert.throws(() => lcm([]), /lcm of an empty list/);
    });
});
