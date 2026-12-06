import { Options, run } from "aoc-copilot";
import { Egdb } from "aoc-copilot/dist/examples";
import { solve } from "./aoc1508-solve";

const options: Options = {};
const args: string[] = process.argv.splice(2);
for (const arg of args) {
    if (arg === '-t') options.testsOnly = true;
    if (arg === '-s') options.skipTests = true;
    if (arg === '1') options.onlyPart = 1;
    if (arg === '2') options.onlyPart = 2;
}

const egdb: Egdb = {
    "reason": "Irregular",
    "part1length": 1,
    "inputs": {
        "selector": "code",
        "indexes": [[0, 2, 5, 8], [18, 22, 26, 30]],
    },
    "answers": {
        "selector": 'code',
        "indexesOrLiterals": [16, 36],
        "transforms": [{
            "functions": [
                { "match": [".* = (\\d+)"] },
                { "at": [1] }
            ],
            "appliesTo": [0, 1],
        }]
    }
};

run(__filename, solve, options, egdb);
