import { run } from "aoc-copilot";
import { solve } from "./aoc2419-solve";

type AocCopilotOptions = {
    testsOnly?: boolean;
    skipTests?: boolean;
    onlyPart?: 1|2;
    forceSubmit?: boolean;
};
const options: AocCopilotOptions = {}

const args: string[] = process.argv.splice(2);
for (const arg of args) {
    if (arg === '-t') options.testsOnly = true;
    if (arg === '-s') options.skipTests = true;
    if (arg === '1') options.onlyPart = 1;
    if (arg === '2') options.onlyPart = 2;
    if (arg === '-f') options.forceSubmit = true;
}

run(__filename, solve, options);
