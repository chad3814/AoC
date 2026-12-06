import { Options, run } from "aoc-copilot";
import { solve } from "./aoc2603-solve";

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
    part1length: 10,
    inputs: {
        selector: 'code',
        indexes: [2,3,4,5,6,7,8,9,11,13,15,16,17,18,20,21,23,25]
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: ['1','1','1','1','2','2','2','2',10,12,'1','1','1','1',19,19,22,24]
    }
});
