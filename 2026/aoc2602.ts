import { Options, run } from "aoc-copilot";
import { solve } from "./aoc2602-solve";

const options: Options = {}

const args: string[] = process.argv.splice(2);
for (const arg of args) {
    if (arg === '-t') options.testsOnly = true;
    if (arg === '-s') options.skipTests = true;
    if (arg === '1') options.onlyPart = 1;
    if (arg === '2') options.onlyPart = 2;
}

run(__filename, solve, options, {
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
});
