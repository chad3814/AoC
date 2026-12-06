import { Options, run } from "aoc-copilot";
import "dot-env";
import { NumericDefaultMap } from "../utils/default-map";

type AdditionalInfo = {
    [key: string]: string;
};

const COLOR_MAP = {
    r: 0,
    o: 1,
    y: 2,
    g: 3,
    b: 4,
    v: 5,
};
const COLOR_REV = ['r', 'o', 'y', 'g', 'b', 'v'] as const;
type Color = keyof typeof COLOR_MAP;

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const robotPath = input.join('').split('').filter((c): c is Color => Object.hasOwn(COLOR_MAP, c));
    let distance = 0;
    if (part === 1) {
        for (const x of robotPath) {
            const pos = distance % 6;
            const cv = COLOR_MAP[x];
            if (pos === cv)
                distance += 6;
            else
                distance += (6 + cv - pos) % 6;
        }
    } else {
        const counts = new NumericDefaultMap<string>();
        for (const x of robotPath) {
            counts.increment(x);
        }
        for (const _ of robotPath) {
            const pos = distance % 6;
            const color = COLOR_REV[pos]!;
            for (let i = 6; i > 0; i--) {
                const cv = (COLOR_MAP[color] + i) % 6;
                const cvColor = COLOR_REV[cv]!;
                if (counts.get(cvColor) > 0) {
                    counts.decrement(cvColor);
                    distance += i;
                    break;
                }
            }
        }
    }
    return distance;
}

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
