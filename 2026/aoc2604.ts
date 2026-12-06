import { Options, run } from "aoc-copilot";
import { solve } from "./aoc2604-solve";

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
    part1length: 1,
    inputs: {
        selector: 'code',
        indexes: [7, 36],
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [34, 38],
    }
});
