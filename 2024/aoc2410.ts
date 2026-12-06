import { run } from "aoc-copilot";
import { solve } from "./aoc2410-solve";

run(__filename, solve, {
    testsOnly: false,
},{
    reason: "wrong",
    part1length: 1,
    inputs: {
        selector: 'code',
        indexes: [18, 41]
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [28, 51]
    }
});
