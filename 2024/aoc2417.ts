import { run } from "aoc-copilot";
import { solve } from "./aoc2417-solve";

type AocCopilotOptions = {
    testsOnly?: boolean;
    skipTests?: boolean;
    onlyPart?: 1|2;
};
const options: AocCopilotOptions = {}

const args: string[] = process.argv.splice(2);
for (const arg of args) {
    if (arg === '-t') options.testsOnly = true;
    if (arg === '-s') options.skipTests = true;
    if (arg === '1') options.onlyPart = 1;
    if (arg === '2') options.onlyPart = 2;
}

run(__filename, solve, options, {
    reason: 'Multiple examples',
    part1length: 1,
    inputs: {
        selector: 'code',
        indexes: [92,99],
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [95,101],
    }
});
