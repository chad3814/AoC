import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Graph, GraphNode } from "../utils/generic-graph";

type Edge<T> = [T, T, number];

// Builds a graph from an edge list. Edges are undirected unless `directed`
// is set. Nodes are added to the graph in the order they first appear.
function build<T>(edges: Edge<T>[], directed = false) {
    const nodes = new Map<T, GraphNode<T>>();
    const get = (value: T): GraphNode<T> => {
        let node = nodes.get(value);
        if (!node) {
            node = new GraphNode(value);
            nodes.set(value, node);
        }
        return node;
    };
    for (const [from, to, cost] of edges) {
        const a = get(from);
        const b = get(to);
        a.addExit(b, cost);
        if (!directed) {
            b.addExit(a, cost);
        }
    }
    const graph = new Graph(nodes.values());
    const node = (value: T): GraphNode<T> => {
        const n = nodes.get(value);
        if (!n) throw new Error(`no node ${String(value)}`);
        return n;
    };
    return { graph, node };
}

function values<T>(nodes: Iterable<GraphNode<T>>): T[] {
    return [...nodes].map((n) => n.value);
}

describe("GraphNode", () => {
    it("gives every node a distinct memo key", () => {
        const a = new GraphNode("a");
        const b = new GraphNode("a");
        assert.match(a.toMemo(), /^\{gn\d+\}$/);
        assert.notEqual(a.toMemo(), b.toMemo());
    });

    it("stringifies to its value", () => {
        assert.equal(String(new GraphNode("abc")), "abc");
    });

    it("starts with no exits and unmarked", () => {
        const a = new GraphNode(1);
        assert.equal(a.numExits, 0);
        assert.deepEqual([...a.exits], []);
        assert.equal(a.mark, false);
    });

    it("records exits with their cost, one direction only", () => {
        const a = new GraphNode("a");
        const b = new GraphNode("b");
        const c = new GraphNode("c");
        a.addExit(b, 3);
        a.addExit(c, 7);
        assert.equal(a.numExits, 2);
        assert.deepEqual([...a.exits], [{ node: b, cost: 3 }, { node: c, cost: 7 }]);
        assert.equal(b.numExits, 0);
    });

    it("replaces an exit to the same node, keeping the latest cost", () => {
        const a = new GraphNode("a");
        const b = new GraphNode("b");
        a.addExit(b, 1);
        a.addExit(b, 5);
        assert.equal(a.numExits, 1);
        assert.deepEqual([...a.exits], [{ node: b, cost: 5 }]);
    });

    it("keys exits by value, so two nodes with equal values share one exit", () => {
        const a = new GraphNode("a");
        const first = new GraphNode("x");
        const second = new GraphNode("x");
        a.addExit(first, 1);
        a.addExit(second, 2);
        assert.equal(a.numExits, 1);
        assert.deepEqual([...a.exits], [{ node: second, cost: 2 }]);
    });
});

describe("Graph", () => {
    it("is empty when built with no nodes", () => {
        const graph = new Graph<number>();
        assert.equal(graph.length, 0);
        assert.deepEqual([...graph.values()], []);
    });

    it("holds the given nodes in order", () => {
        const nodes = [new GraphNode(1), new GraphNode(2), new GraphNode(3)];
        const graph = new Graph(nodes);
        assert.equal(graph.length, 3);
        assert.deepEqual([...graph.values()], nodes);
    });

    it("finds a node by value, or returns null", () => {
        const { graph, node } = build([["a", "b", 1]]);
        assert.equal(graph.getNode("b"), node("b"));
        assert.equal(graph.getNode("z"), null);
    });

    it("builds a memo key from its length, head and tail", () => {
        const { graph, node } = build([["a", "b", 1], ["b", "c", 1]]);
        assert.equal(graph.toMemo(), `gg{3,[${node("a").toMemo()},${node("c").toMemo()}]}`);
    });
});

describe("Graph.dijkstra", () => {
    it("finds the cheapest distance to every node, preferring a cheaper detour", () => {
        const { graph, node } = build([
            ["a", "b", 1],
            ["b", "c", 2],
            ["a", "c", 5],
            ["c", "d", 1],
        ]);
        const { distances, previous } = graph.dijkstra(node("a"));
        assert.equal(distances.get(node("a")), 0);
        assert.equal(distances.get(node("b")), 1);
        assert.equal(distances.get(node("c")), 3);
        assert.equal(distances.get(node("d")), 4);
        assert.deepEqual(previous.get(node("c")), [node("b")]);
        assert.deepEqual(previous.get(node("d")), [node("c")]);
        assert.equal(previous.has(node("a")), false);
    });

    it("records every predecessor when paths tie", () => {
        const { graph, node } = build([
            ["a", "b", 1],
            ["a", "c", 1],
            ["b", "d", 1],
            ["c", "d", 1],
        ]);
        const { distances, previous } = graph.dijkstra(node("a"));
        assert.equal(distances.get(node("d")), 2);
        assert.deepEqual(new Set(previous.get(node("d"))), new Set([node("b"), node("c")]));
    });

    it("leaves unreachable nodes at infinity with no predecessor", () => {
        const { graph, node } = build([
            ["a", "b", 1],
            ["c", "d", 1],
        ]);
        const { distances, previous } = graph.dijkstra(node("a"));
        assert.equal(distances.get(node("b")), 1);
        assert.equal(distances.get(node("c")), Number.POSITIVE_INFINITY);
        assert.equal(distances.get(node("d")), Number.POSITIVE_INFINITY);
        assert.equal(previous.has(node("c")), false);
    });

    it("follows edge direction in a directed graph", () => {
        const { graph, node } = build([
            ["a", "b", 1],
            ["c", "b", 1],
        ], true);
        const { distances } = graph.dijkstra(node("a"));
        assert.equal(distances.get(node("b")), 1);
        assert.equal(distances.get(node("c")), Number.POSITIVE_INFINITY);
    });

    it("stops once it reaches the end node", () => {
        const { graph, node } = build([
            ["a", "b", 1],
            ["b", "c", 1],
            ["c", "d", 1],
            ["d", "e", 1],
        ]);
        const { distances, previous } = graph.dijkstra(node("a"), node("c"));
        assert.equal(distances.get(node("c")), 2);
        assert.deepEqual(previous.get(node("c")), [node("b")]);
        assert.equal(distances.get(node("d")), Number.POSITIVE_INFINITY);
        assert.equal(distances.get(node("e")), Number.POSITIVE_INFINITY);
    });

    it("gives a path that can be walked back from end to start", () => {
        const { graph, node } = build([
            ["a", "b", 1],
            ["b", "c", 1],
            ["c", "d", 1],
            ["a", "x", 4],
            ["x", "d", 4],
        ]);
        const { previous } = graph.dijkstra(node("a"), node("d"));
        const path: GraphNode<string>[] = [];
        let current = node("d");
        while (current !== node("a")) {
            path.push(current);
            const prev = previous.get(current)?.[0];
            assert.ok(prev, `no predecessor for ${current.value}`);
            current = prev;
        }
        path.push(current);
        assert.deepEqual(values(path), ["d", "c", "b", "a"]);
    });

    it("handles a start node with no exits", () => {
        const { graph, node } = build([["a", "b", 1]], true);
        const { distances, previous } = graph.dijkstra(node("b"));
        assert.equal(distances.get(node("b")), 0);
        assert.equal(distances.get(node("a")), Number.POSITIVE_INFINITY);
        assert.equal(previous.size, 0);
    });

    it("returns the cached result for the same start and end", () => {
        const { graph, node } = build([["a", "b", 1]]);
        assert.equal(graph.dijkstra(node("a")), graph.dijkstra(node("a")));
        assert.notEqual(graph.dijkstra(node("a")), graph.dijkstra(node("b")));
    });
});

describe("Graph.recursiveCount", () => {
    it("counts paths that pass through both dac and fft", () => {
        const { graph, node } = build([
            ["svr", "a", 1],
            ["svr", "b", 1],
            ["a", "dac", 1],
            ["b", "dac", 1],
            ["dac", "fft", 1],
            ["fft", "out", 1],
            ["dac", "out", 1],
            ["svr", "out", 1],
        ], true);
        assert.equal(graph.recursiveCount(node("svr"), node("out")), 2);
    });

    it("returns 0 when no path passes through both", () => {
        const { graph, node } = build([
            ["svr", "dac", 1],
            ["dac", "out", 1],
            ["svr", "fft", 1],
            ["fft", "out", 1],
        ], true);
        assert.equal(graph.recursiveCount(node("svr"), node("out")), 0);
    });

    it("leaves every node unmarked afterwards", () => {
        const { graph, node } = build([
            ["svr", "dac", 1],
            ["dac", "fft", 1],
            ["fft", "out", 1],
        ], true);
        assert.equal(graph.recursiveCount(node("svr"), node("out")), 1);
        for (const n of graph.values()) {
            assert.equal(n.mark, false, `${n.value} is still marked`);
        }
    });
});

describe("Graph.pathCount", () => {
    // a - b
    // |   |
    // c - d, plus a b-c diagonal: 4 simple paths from a to d
    const square: Edge<string>[] = [
        ["a", "b", 1],
        ["a", "c", 1],
        ["b", "d", 1],
        ["c", "d", 1],
        ["b", "c", 1],
    ];

    it("counts every simple path from start to end", () => {
        const { graph, node } = build(square);
        assert.equal(graph.pathCount(node("a"), node("d")), 4);
    });

    it("counts only the paths the filter accepts", () => {
        const { graph, node } = build(square);
        const b = node("b");
        assert.equal(graph.pathCount(node("a"), node("d"), (set) => set.has(b)), 3);
    });

    it("counts one path when start is the end", () => {
        const { graph, node } = build(square);
        assert.equal(graph.pathCount(node("a"), node("a")), 1);
    });

    it("returns 0 when the end is unreachable", () => {
        const { graph, node } = build([["a", "b", 1], ["c", "d", 1]]);
        assert.equal(graph.pathCount(node("a"), node("d")), 0);
    });
});

describe("Graph.pathCountThrough", () => {
    const square: Edge<string>[] = [
        ["a", "b", 1],
        ["a", "c", 1],
        ["b", "d", 1],
        ["c", "d", 1],
        ["b", "c", 1],
    ];

    it("counts every simple path when nothing is required", () => {
        const { graph, node } = build(square);
        assert.equal(graph.pathCountThrough(node("a"), node("d"), []), 4);
    });

    it("counts only paths that visit the required node", () => {
        const { graph, node } = build(square);
        assert.equal(graph.pathCountThrough(node("a"), node("d"), [node("b")]), 3);
    });

    it("counts only paths that visit all the required nodes", () => {
        const { graph, node } = build(square);
        assert.equal(graph.pathCountThrough(node("a"), node("d"), [node("b"), node("c")]), 2);
    });

    it("agrees with pathCount given an equivalent filter", () => {
        const { graph, node } = build(square);
        const b = node("b");
        const c = node("c");
        assert.equal(
            graph.pathCountThrough(node("a"), node("d"), [b, c]),
            graph.pathCount(node("a"), node("d"), (set) => set.has(b) && set.has(c)),
        );
    });
});

describe("Graph.getAllPaths", () => {
    it("returns both routes around a diamond", () => {
        const { graph, node } = build([
            ["a", "b", 1],
            ["a", "c", 1],
            ["b", "d", 1],
            ["c", "d", 1],
        ], true);
        const paths = graph.getAllPaths(node("a"), node("d")).map((p) => values(p).sort());
        assert.deepEqual(paths.sort(), [["a", "b", "d"], ["a", "c", "d"]]);
    });

    it("returns the single path along a line", () => {
        const { graph, node } = build([
            ["a", "b", 1],
            ["b", "c", 1],
        ]);
        const paths = graph.getAllPaths(node("a"), node("c"));
        assert.equal(paths.length, 1);
        assert.deepEqual(values(paths[0] ?? []), ["a", "b", "c"]);
    });

    it("returns no paths when the end is unreachable", () => {
        const { graph, node } = build([["a", "b", 1], ["c", "d", 1]]);
        assert.deepEqual(graph.getAllPaths(node("a"), node("d")), []);
    });
});

describe("Graph.minDistance", () => {
    it("returns the cheapest walk to a node with no unvisited neighbours", () => {
        const { graph, node } = build([
            ["a", "b", 2],
            ["b", "c", 3],
        ]);
        assert.equal(graph.minDistance(node("a")), 5);
        assert.equal(graph.minDistance(node("b")), 2);
    });

    it("returns 0 for a node with no exits", () => {
        const { graph, node } = build([["a", "b", 1]], true);
        assert.equal(graph.minDistance(node("b")), 0);
    });
});

describe("Graph.maxDistance", () => {
    it("returns the longest simple path from the start", () => {
        const { graph, node } = build([
            ["a", "b", 1],
            ["b", "c", 1],
            ["a", "c", 5],
        ]);
        assert.equal(graph.maxDistance(node("a")), 6);
    });

    it("picks the longer branch", () => {
        const { graph, node } = build([
            ["a", "b", 2],
            ["b", "c", 3],
        ]);
        assert.equal(graph.maxDistance(node("b")), 3);
        assert.equal(graph.maxDistance(node("a")), 5);
    });

    it("returns 0 for a node with no exits", () => {
        const { graph, node } = build([["a", "b", 1]], true);
        assert.equal(graph.maxDistance(node("b")), 0);
    });
});
