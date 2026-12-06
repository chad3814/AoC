import { run } from "aoc-copilot";
import { solve } from "./aoc2511-solve";

run(__filename, solve, {}, {
    reason: 'different test',
    part1length: 1,
    inputs: {
        selector: 'code',
        indexes: [0, 44],
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [32, 48]
    }
});
