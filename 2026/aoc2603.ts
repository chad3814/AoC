import { run } from "aoc-copilot";
import "dot-env";
import { DefaultMap, NumericDefaultMap } from "../utils/default-map";

type AdditionalInfo = {
    [key: string]: string;
};

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const map = input.map(i => i.split(''));
    let squares = 0;
    const WIDTH = map[0].length;
    const HEIGHT = map.length;
    // console.log(`${WIDTH} x ${HEIGHT} map:\n${input.join('\n')}`);
    for (let y = 0; y < HEIGHT - 1; y++) {
        for (let x = 0; x < WIDTH - 1; x++) {
            if (map[y][x] !== '#') continue;
            const MAX_ROWS = part === 1 ? 1 : x + 1;
            // console.log(`top-left corner: (${x}, ${y})`, 'rows:', MAX_ROWS);
            for (let k = 0; k < MAX_ROWS; k++) {
                for (let j = 1; j < WIDTH - x; j++) {
                    if (y + k >= HEIGHT || map[y+k][x+j] !== '#') continue;
                    // console.log(`top-right corner: (${x+j}, ${y+k})`);
                    if (y + j + k < HEIGHT &&
                        map[y+k+j][x+j-k] === '#' &&
                        map[y+j][x-k] === '#') {
                            // console.log(`made a square with (${x+j-k}, ${y+j+k}) and (${x-k}, ${y+j})`);
                            squares++;
                    }
                }
            }
        }
    }
    return squares;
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
