import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import { solve as solve01 } from "../2026/aoc2601-solve";
import { solve as solve02 } from "../2026/aoc2602-solve";
import { solve as solve03 } from "../2026/aoc2603-solve";
import { solve as solve04 } from "../2026/aoc2604-solve";
import { solve as solve05 } from "../2026/aoc2605-solve";
import { solve as solve06 } from "../2026/aoc2606-solve";

// These examples were written for these tests (not copied from the puzzles),
// with expected answers worked out by hand from the puzzle rules.

const RESULT_MARKER = "__SOLVE_RESULT__";

// Runs solve() in a child process that is killed after `timeoutMs`. A test
// timeout can't interrupt a solve() stuck in a synchronous loop, because the
// loop blocks the event loop the timer needs; a separate process can be killed.
function solveInChild(
    modulePath: string,
    input: string[],
    part: number,
    test: boolean,
    timeoutMs: number,
): Promise<string | number> {
    const script = `
        const { solve } = require(${JSON.stringify(resolve(__dirname, modulePath))});
        solve(${JSON.stringify(input)}, ${part}, ${test}).then(
            (r) => console.log(${JSON.stringify(RESULT_MARKER)} + JSON.stringify(r)),
        );
    `;
    return new Promise((resolvePromise, reject) => {
        execFile(process.execPath, ["--import", "tsx", "-e", script], { timeout: timeoutMs }, (error, stdout) => {
            if (error) {
                reject(error.killed
                    ? new Error(`solve() did not return within ${timeoutMs}ms`)
                    : error);
                return;
            }
            const line = stdout.split("\n").find((l) => l.startsWith(RESULT_MARKER));
            if (line === undefined) {
                reject(new Error(`solve() printed no result:\n${stdout}`));
                return;
            }
            resolvePromise(JSON.parse(line.slice(RESULT_MARKER.length)) as string | number);
        });
    });
}

describe("2026 day 1: most and least common IDs", () => {
    // 10 x5, 20 x4, 30 x3, 40 x2, 50 x1, shuffled, with a trailing blank line
    const input = ["10", "20", "30", "10", "40", "20", "10", "30", "50", "20", "10", "40", "30", "20", "10", ""];

    it("part 1 multiplies the three most common IDs", async () => {
        assert.equal(await solve01(input, 1, true), 10 * 20 * 30);
    });

    it("part 2 multiplies the three least common IDs", async () => {
        assert.equal(await solve01(input, 2, true), 50 * 40 * 30);
    });
});

describe("2026 day 2: robot waypoints", () => {
    it("part 1 follows the program in order", async () => {
        // y: 2, g: 1, r: 3
        assert.equal(await solve02(["ygr"], 1, true), 6);
        // v: 5, then the next violet is a full lap away twice: 6 + 6
        assert.equal(await solve02(["vvv"], 1, true), 17);
    });

    it("part 1 joins a program split across lines", async () => {
        assert.equal(await solve02(["yg", "r"], 1, true), 6);
    });

    it("part 2 always takes the furthest remaining instruction", async () => {
        // from r: r (6); from r: g (3); from g: y (5)
        assert.equal(await solve02(["ygr"], 2, true), 14);
        assert.equal(await solve02(["vvv"], 2, true), 17);
    });
});

describe("2026 day 3: squares of trees", () => {
    const block = [
        "##.",
        "##.",
        "...",
    ];
    const diamond = [
        ".#.",
        "#.#",
        ".#.",
    ];
    const full4 = [
        "####",
        "####",
        "####",
        "####",
    ];

    it("part 1 counts grid-aligned squares", async () => {
        assert.equal(await solve03(block, 1, true), 1);
        assert.equal(await solve03(diamond, 1, true), 0);
        // sides 1, 2, 3: 9 + 4 + 1
        assert.equal(await solve03(full4, 1, true), 14);
    });

    it("part 2 also counts rotated squares", async () => {
        assert.equal(await solve03(block, 2, true), 1);
        assert.equal(await solve03(diamond, 2, true), 1);
        // 14 aligned, plus side vectors (1,1) x4, (1,2) x1 and (2,1) x1
        assert.equal(await solve03(full4, 2, true), 20);
    });
});

describe("2026 day 4: barcode printer", () => {
    it("part 1 sums the shortest repeating instructions for each barcode", async () => {
        // rgrgr: 2, r?r?r: 1, ro?o: 2, ??: 1, rgbr?b?g: 3
        assert.equal(await solve04(["rgrgr", "r?r?r", "ro?o", "??", "rgbr?b?g"], 1, true), 9);
    });

    it("part 2 treats all the lines as one barcode", async () => {
        assert.equal(await solve04(["rg", "r"], 1, true), 3);
        // rgr
        assert.equal(await solve04(["rg", "r"], 2, true), 2);
    });
});

describe("2026 day 5: fancy microwave", () => {
    it("part 1 sums values reachable in at most three presses", async () => {
        // 0, 1, 2, 4, 11, 21, 22, 111
        assert.equal(await solve05(["[1] [*2]"], 1, true), 172);
        // 0, 9, 11, 13, 99, 119, 143, 999
        assert.equal(await solve05(["[9] [oct]"], 1, true), 1393);
        // 0, 5, 55, 555
        assert.equal(await solve05(["[5] [bksp]"], 1, true), 615);
    });

    // Run in a child process so a solve() that never returns fails this test
    // instead of hanging the whole run.
    it("part 2 sums every value reachable within four digits", async () => {
        const day5 = "../2026/aoc2605-solve.ts";
        // 0, 5, 55, 555, 5555 (a fifth 5 would exceed four digits)
        assert.equal(await solveInChild(day5, ["[5] [bksp]"], 2, true, 5000), 6170);
        // 0 becomes 8, which then stays 8
        assert.equal(await solveInChild(day5, ["[0->8]"], 2, true, 5000), 8);
    });
});

// Builds an instruction manual for a grid of light IDs: each light lists the
// lights to its right and below, so every wire appears exactly once.
function manual(grid: number[][]): string[] {
    const lines: string[] = [];
    for (let y = 0; y < grid.length; y++) {
        const row = grid[y]!;
        for (let x = 0; x < row.length; x++) {
            const exits: number[] = [];
            const right = row[x + 1];
            const below = grid[y + 1]?.[x];
            if (right !== undefined) exits.push(right);
            if (below !== undefined) exits.push(below);
            if (exits.length > 0) lines.push(`${row[x]}-${exits.join(",")}`);
        }
    }
    return lines;
}

describe("2026 day 6: airfield lights", () => {
    // Laid out so the example coordinates (1 at 11,20; 2 at 10,22; 3 at 12,20)
    // fit with x = 10 + column and y = 20 + row, putting light 7 at 10,21.
    const small = [
        [4, 1, 3],
        [7, 5, 9],
        [2, 6, 8],
    ];
    const large = [
        [12, 7, 25, 3, 18],
        [9, 21, 4, 16, 1],
        [23, 14, 11, 6, 20],
        [2, 19, 8, 24, 13],
        [15, 5, 22, 10, 17],
    ];

    it("part 1 finds the light in the middle of the grid", async () => {
        assert.equal(await solve06(manual(small), 1, true), 5);
        assert.equal(await solve06(manual(large), 1, true), 11);
    });

    it("part 2 places the target light using the example alignment", async () => {
        assert.equal(await solve06(manual(small), 2, true), "10,21");
    });
});
