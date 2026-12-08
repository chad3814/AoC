import { argsToOptions, Options, run } from "aoc-copilot";
import { solve } from "./aoc2607-solve";

const options: Options = argsToOptions(process.argv);

run(__filename, solve, options, {
    reason: 'only test cases for part 1',
    part1length: 1,
    inputs: {
        indexes: [21],
        selector: 'code',
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [56],
    },
});
