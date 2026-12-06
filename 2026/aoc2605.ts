import { argsToOptions, Options, run } from "aoc-copilot";
import { solve } from "./aoc2605-solve";

const options: Options = argsToOptions(process.argv.splice(2));

run(__filename, solve, options/*, {
    reason: 'multiple example',
    part1length: 4,
    inputs: {
        selector: 'code',
        indexes: [12,15,17,19,43,46,49,51]
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [14,11,30,35,45,48,50,52]
    }
}*/);
