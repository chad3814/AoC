import { run } from "aoc-copilot";
import { solve } from "./aoc2414-solve";

run(__filename, solve, undefined, {
    reason: 'No part 2 test',
    part1length: 1,
    inputs: {
        selector: 'code',
        indexes: [2]
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [29]
    }
});
