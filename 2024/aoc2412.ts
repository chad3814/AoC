import { run } from "aoc-copilot";
import { solve } from "./aoc2412-solve";

run(__filename, solve, undefined, {
    reason: 'multiple',
    part1length: 3,
    inputs: {
        selector: 'code',
        indexes: [0,25,54,0,25,99,106,54],
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [47,52,77,94,97,104,105,137]
    }
});
