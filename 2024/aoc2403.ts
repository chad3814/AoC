import { run } from "aoc-copilot";
import { solve } from "./aoc2403-solve";

run(__filename, solve, {
    testsOnly: false,
}, {
    reason: "wrong",
    part1length: 1,
    inputs: {
        selector: 'code',
        indexes: [15, 28]
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [17, 34]
    }
});
