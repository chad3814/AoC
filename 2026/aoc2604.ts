import { run } from "aoc-copilot";
import "dot-env";
import { DefaultMap, NumericDefaultMap } from "../utils/default-map";

type AdditionalInfo = {
    [key: string]: string;
};

function print(pattern: string, len: number): string {
    let str = "";
    for (let i = 0; i < len; i++) {
        str += pattern[i % pattern.length];
    }
    return str;
}

function match(barcode: string, printed: string): bool {
    if (barcode.length !== printed.length) return false;
    const bc = barcode.replaceAll('?', '[roygbv]');
    const re = new RegExp(`^${bc}$`);
    //console.log(`match: ${barcode} ${printed}: ${!!printed.match(re)}`);
    return !!printed.match(re);
}

const COLORS = 'roygbv'.split('');

function makePatterns(possible: string[], len: number): string[] {
    const patterns: string[] = [...possible];
    for (let i = 2; i <= len; i++) {
        const sub = [...patterns];
        patterns.length = 0;
        for (let x of sub) {
            for (let p of possible) {
                patterns.push(x + p);
            }
        }
    }
    return patterns;
}

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    let total = 0;
    if (part === 2) {
        input = [input.join('')];
    }
    for (const barcode of input) {
        if (!!barcode.match(/^\?+$/)) {
            console.log(`barcode ${barcode} is all ? - +1`);
            total++;
            continue;
        }
        for (let L = 1; L <= barcode.length; L++) {
            const slot = new Array<null|string>(L).fill(null);
            let good = true;
            for (let i = 0; i < barcode.length; i++) {
                const c = barcode[i];
                if (c === '?') continue;
                const r = i % L;
                if (slot[r] === null) {
                    slot[r] = c;
                } else if (slot[r] !== c) {
                    good = false;
                    break;
                }
            }
            if (good) {
                console.log(`barcode ${barcode} wins at length ${L}`)
                total += L;
                break;
            }
        }
    }
    return total;
}

const options: AocCopilotOptions = {}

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
