import { argsToOptions, Options, run } from "aoc-copilot";
import { solve } from "./aoc2610-solve";

const options: Options = argsToOptions(process.argv);

run(__filename, solve, options, {
    reason: 'Implied Answer',
    part1length: 1,
    inputs: {
        selector: 'code',
        indexes: [4, 4],
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [15, [17, 20, 22]],
        transforms: [{
            functions: [
                { map: [
                    [{ parseInt: [] }]
                ] },
                { product: [] },
                { toString: [] }
            ],
            appliesTo: [1]
        }],
    }
});
