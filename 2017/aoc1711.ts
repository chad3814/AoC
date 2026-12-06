import { logger, run } from "aoc-copilot";
import { Path, PointLike } from "../utils/point";
import { DefaultMap } from "../utils/default-map";

type AdditionalInfo = {
    [key: string]: string;
};

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const steps = input[0].split(',');
    let x = 0;
    let y = 0;
    let maxDist = 0;
    for (const step of steps) {
        switch (step) {
            case 'nw':
                x--; y--;
                break;
            case 'n':
                y -= 2;
                break;
            case 'ne':
                x++; y--;
                break;
            case 'se':
                x++; y++;
                break;
            case 's':
                y += 2;
                break;
            case 'sw':
                x--; y++;
                break;
        }
        const dist = Math.abs(x)+Math.abs((Math.abs(y)-Math.abs(x))/2);
        maxDist = Math.max(maxDist, dist);
        logger.log(`(${x}, ${y}): dist: ${dist}, maxDist: ${maxDist}`);
    }
    if (part === 1) {
        // console.log(startPoint, '=>', path, '=>', childPoint);
        return Math.abs(x)+Math.abs((Math.abs(y)-Math.abs(x))/2);
    }
    return maxDist;
}

run(__filename, solve);
