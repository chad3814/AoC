import { argsToOptions, Options, run } from "aoc-copilot";
import { solve } from "./aoc2606-solve";

const options: Options = argsToOptions(process.argv.splice(2));

run(__filename, solve, options, {
    reason: 'multiple example',
    part1length: 1,
    inputs: {
        selector: 'code',
        indexes: [0,0]
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [15,33],
    }
});
