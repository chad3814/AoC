import { run } from "aoc-copilot";
import { solve } from "./aoc2424-solve";

run(__filename, solve, undefined, {
    reason: 'Multiple examples',
    part1length: 2,
    inputs: {
        selector: 'code',
        indexes: [17, 38],
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [37, 43]
    }
});
