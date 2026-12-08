import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import { DLX, type OneOrZero } from "../utils/dlx";

type Call = "count" | "has";

type Matrix = {
    columnCount: number;
    // indexes of the columns that are secondary (covered at most once)
    secondary?: number[];
    // column index -> how many times it must be covered
    multiplicity?: Record<number, number>;
    rows: OneOrZero[][];
    // methods to call, in order, on the same DLX (default: one solveCount)
    calls?: Call[];
};

const RESULT_MARKER = "__DLX_RESULT__";

// Builds each matrix and runs its calls in a child process that is killed
// after `timeoutMs`. A search stuck in a synchronous loop can't be interrupted
// by a test timeout, but a separate process can be killed. Columns are named
// c0, c1, ... Returns, for each matrix, the result of each call.
function runMatrices(matrices: Matrix[], timeoutMs = 10000): Promise<(number | boolean)[][]> {
    const script = `
        const { DLX } = require(${JSON.stringify(resolve(__dirname, "../utils/dlx.ts"))});
        const results = ${JSON.stringify(matrices)}.map((m) => {
            const names = Array.from({ length: m.columnCount }, (_, i) => "c" + i);
            const dlx = new DLX(names, {
                secondary: (m.secondary ?? []).map((i) => names[i]),
                multiplicity: Object.fromEntries(Object.entries(m.multiplicity ?? {}).map(([i, n]) => [names[i], n])),
            });
            for (const row of m.rows) dlx.addRow(row);
            return (m.calls ?? ["count"]).map((c) => (c === "count" ? dlx.solveCount() : dlx.hasSolution()));
        });
        console.log(${JSON.stringify(RESULT_MARKER)} + JSON.stringify(results));
    `;
    return new Promise((resolvePromise, reject) => {
        execFile(process.execPath, ["--import", "tsx", "-e", script], { timeout: timeoutMs }, (error, stdout) => {
            if (error) {
                reject(error.killed
                    ? new Error(`DLX did not return within ${timeoutMs}ms`)
                    : error);
                return;
            }
            const line = stdout.split("\n").find((l) => l.startsWith(RESULT_MARKER));
            if (line === undefined) {
                reject(new Error(`DLX printed no result:\n${stdout}`));
                return;
            }
            resolvePromise(JSON.parse(line.slice(RESULT_MARKER.length)) as (number | boolean)[][]);
        });
    });
}

async function solveCount(columnCount: number, rows: OneOrZero[][], secondary: number[] = []): Promise<number> {
    const [[count]] = await runMatrices([{ columnCount, rows, secondary }]) as [[number]];
    return count;
}

async function hasSolution(columnCount: number, rows: OneOrZero[][], secondary: number[] = []): Promise<boolean> {
    const [[has]] = await runMatrices([{ columnCount, rows, secondary, calls: ["has"] }]) as [[boolean]];
    return has;
}

// Counts covers by trying every subset of rows: primary columns covered
// exactly once (or their multiplicity), secondary columns at most once. Only
// usable for small matrices, but obviously correct, so it is the reference
// for DLX.
function bruteForceCount(
    columnCount: number,
    rows: OneOrZero[][],
    secondary: number[] = [],
    multiplicity: Record<number, number> = {},
): number {
    let count = 0;
    for (let mask = 0; mask < (1 << rows.length); mask++) {
        const covered = Array.from({ length: columnCount }, () => 0);
        for (let r = 0; r < rows.length; r++) {
            if ((mask & (1 << r)) === 0) continue;
            rows[r]!.forEach((bit, c) => { covered[c]! += bit; });
        }
        if (covered.every((n, c) => (secondary.includes(c) ? n <= 1 : n === (multiplicity[c] ?? 1)))) count++;
    }
    return count;
}

// Rows for tiling a width x height grid with dominoes; one column per cell.
function dominoRows(width: number, height: number): OneOrZero[][] {
    const rows: OneOrZero[][] = [];
    const cell = (x: number, y: number) => y * width + x;
    const row = (a: number, b: number) => {
        const r = Array.from({ length: width * height }, (): OneOrZero => 0);
        r[a] = 1;
        r[b] = 1;
        rows.push(r);
    };
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (x + 1 < width) row(cell(x, y), cell(x + 1, y));
            if (y + 1 < height) row(cell(x, y), cell(x, y + 1));
        }
    }
    return rows;
}

// Rows for placing `pieces` distinct dominoes anywhere on a width x height
// grid without overlapping. Columns: one per piece (primary), then one per
// cell (secondary, since cells may stay empty).
function pieceRows(pieces: number, width: number, height: number): Matrix {
    const rows: OneOrZero[][] = [];
    for (let p = 0; p < pieces; p++) {
        for (const cells of dominoRows(width, height)) {
            const pieceCols = Array.from({ length: pieces }, (_, i): OneOrZero => (i === p ? 1 : 0));
            rows.push([...pieceCols, ...cells]);
        }
    }
    const secondary = Array.from({ length: width * height }, (_, i) => pieces + i);
    return { columnCount: pieces + width * height, rows, secondary };
}

// Like pieceRows(), but the pieces are `copies` identical dominoes sharing one
// column with that multiplicity.
function identicalPieceRows(copies: number, width: number, height: number): Matrix {
    return { ...pieceRows(1, width, height), multiplicity: { 0: copies } };
}

// Small deterministic PRNG (mulberry32) so failures are reproducible.
function rng(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// Random small matrices. With `withSecondary`, some columns are secondary and
// every row uses at least one primary column (rows using only secondary
// columns are never chosen by DLX, while brute force would count them). With
// `withMultiplicity`, some primary columns need 2 or 3 rows.
function randomMatrices(seed: number, trials: number, withSecondary: boolean, withMultiplicity = false): Matrix[] {
    const random = rng(seed);
    const matrices: Matrix[] = [];
    for (let trial = 0; trial < trials; trial++) {
        const columnCount = 1 + Math.floor(random() * 6);
        const secondary: number[] = [];
        if (withSecondary) {
            // keep column 0 primary so every row can use a primary column
            for (let c = 1; c < columnCount; c++) if (random() < 0.4) secondary.push(c);
        }
        const primary = Array.from({ length: columnCount }, (_, c) => c).filter((c) => !secondary.includes(c));
        const multiplicity: Record<number, number> = {};
        if (withMultiplicity) {
            for (const c of primary) if (random() < 0.5) multiplicity[c] = 2 + Math.floor(random() * 2);
        }
        const rowCount = 1 + Math.floor(random() * 12);
        const rows: OneOrZero[][] = [];
        for (let r = 0; r < rowCount; r++) {
            const row = Array.from({ length: columnCount }, (): OneOrZero => (random() < 0.35 ? 1 : 0));
            if (!primary.some((c) => row[c] === 1)) row[primary[Math.floor(random() * primary.length)]!] = 1;
            rows.push(row);
        }
        matrices.push({ columnCount, rows, secondary, multiplicity, calls: ["count", "has"] });
    }
    return matrices;
}

async function assertMatchesBruteForce(matrices: Matrix[]): Promise<void> {
    const actual = await runMatrices(matrices);
    for (let trial = 0; trial < matrices.length; trial++) {
        const { columnCount, rows, secondary, multiplicity } = matrices[trial]!;
        const expected = bruteForceCount(columnCount, rows, secondary, multiplicity);
        assert.deepEqual(
            actual[trial],
            [expected, expected > 0],
            `trial ${trial}: secondary ${JSON.stringify(secondary)} multiplicity ${JSON.stringify(multiplicity)} rows ${JSON.stringify(rows)}`,
        );
    }
}

// From "Dancing Links": the only cover is rows 0, 3 and 4.
const KNUTH: OneOrZero[][] = [
    [0, 0, 1, 0, 1, 1, 0],
    [1, 0, 0, 1, 0, 0, 1],
    [0, 1, 1, 0, 0, 1, 0],
    [1, 0, 0, 1, 0, 0, 0],
    [0, 1, 0, 0, 0, 0, 1],
    [0, 0, 0, 1, 1, 0, 1],
];

describe("DLX.solveCount", () => {
    it("finds the single solution to Knuth's example", async () => {
        assert.equal(await solveCount(7, KNUTH), 1);
    });

    it("counts one cover for a matrix with no columns", async () => {
        assert.equal(await solveCount(0, []), 1);
    });

    it("counts zero covers when a column has no rows", async () => {
        assert.equal(await solveCount(3, [[1, 1, 0]]), 0);
    });

    it("counts zero covers when rows overlap but cannot partition", async () => {
        assert.equal(await solveCount(3, [[1, 1, 0], [0, 1, 1]]), 0);
    });

    it("counts every cover when there are several", async () => {
        // {0}{1}{2}, {01}{2}, {0}{12}, {012}
        const rows: OneOrZero[][] = [
            [1, 0, 0], [0, 1, 0], [0, 0, 1],
            [1, 1, 0], [0, 1, 1], [1, 1, 1],
        ];
        assert.equal(await solveCount(3, rows), 4);
    });

    it("counts domino tilings of small grids", async () => {
        // 2xn tilings follow Fibonacci; a 4x4 grid has 36.
        const sizes = [[2, 2], [3, 2], [4, 2], [4, 3], [4, 4]] as const;
        const counts = await runMatrices(sizes.map(([w, h]) => ({ columnCount: w * h, rows: dominoRows(w, h) })));
        assert.deepEqual(counts, [[2], [3], [5], [11], [36]]);
    });

    it("restores the matrix, so solving twice gives the same count", async () => {
        const counts = await runMatrices([{ columnCount: 16, rows: dominoRows(4, 4), calls: ["count", "count"] }]);
        assert.deepEqual(counts, [[36, 36]]);
    });

    it("rejects a row with the wrong number of columns", () => {
        assert.throws(() => new DLX(["a", "b"]).addRow([1, 0, 1]), /Invalid number of columns/);
    });

    it("matches a brute-force count on random matrices", async () => {
        await assertMatchesBruteForce(randomMatrices(2026, 500, false));
    });
});

describe("DLX secondary columns", () => {
    it("lets a secondary column stay uncovered", async () => {
        // columns a, b, s: rows {a}, {b}, {a,s}
        const rows: OneOrZero[][] = [[1, 0, 0], [0, 1, 0], [1, 0, 1]];
        // all primary: only {a,s}{b}
        assert.equal(await solveCount(3, rows), 1);
        // s secondary: {a}{b} as well
        assert.equal(await solveCount(3, rows, [2]), 2);
    });

    it("still covers a secondary column at most once", async () => {
        // {a,s} and {b,s} both need s
        assert.equal(await solveCount(3, [[1, 0, 1], [0, 1, 1]], [2]), 0);
    });

    it("counts one cover when every column is secondary", async () => {
        assert.equal(await solveCount(2, [[1, 0], [0, 1]], [0, 1]), 1);
    });

    it("rejects a secondary name that isn't a column", () => {
        assert.throws(() => new DLX(["a", "b"], { secondary: ["c"] }), /Unknown secondary column c/);
    });

    it("places pieces on a grid without filling it", async () => {
        // A 2x3 grid has 7 domino positions. Two distinct pieces: 2x2 has 2
        // disjoint pairs of positions, each placed 2 ways round.
        const counts = await runMatrices([pieceRows(1, 3, 2), pieceRows(2, 2, 2), pieceRows(3, 2, 2)]);
        assert.deepEqual(counts, [[7], [4], [0]]);
    });

    it("matches a brute-force count on random matrices", async () => {
        await assertMatchesBruteForce(randomMatrices(1225, 500, true));
    });
});

describe("DLX.hasSolution", () => {
    it("is true when there is a cover and false when there isn't", async () => {
        assert.equal(await hasSolution(7, KNUTH), true);
        assert.equal(await hasSolution(0, []), true);
        assert.equal(await hasSolution(3, [[1, 1, 0], [0, 1, 1]]), false);
        assert.equal(await hasSolution(3, [[1, 0, 1], [0, 1, 1]], [2]), false);
        assert.equal(await hasSolution(3, [[1, 0, 0], [0, 1, 0]], [2]), true);
    });

    it("restores the matrix after stopping early", async () => {
        const counts = await runMatrices([{ columnCount: 16, rows: dominoRows(4, 4), calls: ["has", "count", "has"] }]);
        assert.deepEqual(counts, [[true, 36, true]]);
    });

    it("stops at the first solution instead of counting them all", async () => {
        // An 8x8 grid has 12,988,816 domino tilings; counting them all would
        // take far longer than the 2s allowed here.
        const counts = await runMatrices([{ columnCount: 64, rows: dominoRows(8, 8), calls: ["has"] }], 2000);
        assert.deepEqual(counts, [[true]]);
    });
});

describe("DLX multiplicity", () => {
    it("covers a column exactly that many times", async () => {
        // columns a (x2), b: rows {a}, {a}, {a,b}, {b}
        const rows: OneOrZero[][] = [[1, 0], [1, 0], [1, 1], [0, 1]];
        // {a}{a}{b}, {a}{a,b} twice
        const [[count]] = await runMatrices([{ columnCount: 2, rows, multiplicity: { 0: 2 } }]) as [[number]];
        assert.equal(count, 3);
    });

    it("finds no cover when there are fewer rows than needed", async () => {
        const counts = await runMatrices([
            { columnCount: 1, rows: [[1], [1]], multiplicity: { 0: 3 }, calls: ["count", "has"] },
        ]);
        assert.deepEqual(counts, [[0, false]]);
    });

    it("finds each set of identical pieces once, not once per order", async () => {
        // k identical pieces = k separate pieces / k!
        const counts = await runMatrices([
            pieceRows(3, 3, 2), identicalPieceRows(3, 3, 2),
            pieceRows(2, 3, 2), identicalPieceRows(2, 3, 2),
            pieceRows(3, 4, 2), identicalPieceRows(3, 4, 2),
        ]);
        assert.deepEqual(counts, [[18], [3], [22], [11], [156], [26]]);
    });

    it("accepts a Map as well as an object", () => {
        const dlx = new DLX(["a", "b"], { multiplicity: new Map([["a", 2]]) });
        dlx.addRow([1, 0]);
        dlx.addRow([1, 1]);
        assert.equal(dlx.solveCount(), 1);
    });

    it("rejects bad multiplicities", () => {
        assert.throws(() => new DLX(["a"], { multiplicity: { b: 2 } }), /Unknown multiplicity column b/);
        assert.throws(
            () => new DLX(["a"], { secondary: ["a"], multiplicity: { a: 2 } }),
            /Secondary column a can't have a multiplicity/,
        );
        assert.throws(() => new DLX(["a"], { multiplicity: { a: 0 } }), /must be a positive integer/);
        assert.throws(() => new DLX(["a"], { multiplicity: { a: 1.5 } }), /must be a positive integer/);
    });

    it("restores the matrix, including multiplicities, after each search", async () => {
        const counts = await runMatrices([{ ...identicalPieceRows(3, 4, 2), calls: ["has", "count", "count", "has"] }]);
        assert.deepEqual(counts, [[true, 26, 26, true]]);
    });

    it("rules out impossible packings without trying every order", async () => {
        // 11 dominoes can't fit in 20 cells. As 11 separate pieces this takes
        // well over 20s; with one column of multiplicity 11 it's instant.
        const counts = await runMatrices([{ ...identicalPieceRows(11, 4, 5), calls: ["has"] }], 2000);
        assert.deepEqual(counts, [[false]]);
    });

    it("matches a brute-force count on random matrices", async () => {
        await assertMatchesBruteForce(randomMatrices(1207, 500, true, true));
    });
});
