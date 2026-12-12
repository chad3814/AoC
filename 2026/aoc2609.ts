import { argsToOptions, Options, run } from "aoc-copilot";
import { solve } from "./aoc2609-solve";

const options: Options = argsToOptions(process.argv);

run(__filename, solve, options, {
    reason: 'multiple examples',
    part1length: 3,
    inputs: {
        selector: 'code',
        indexes: [8,37,38,37,8,38],
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [35,36,39,36,44,46]
    }
});
