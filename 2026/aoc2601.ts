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
    const ids: number[] = [];
    const counts = new NumericDefaultMap<number>();
    for (const x of input) {
        if (x !== '') {
            const id = parseInt(x, 10);
            ids.push(id);
            counts.increment(id);
        }
    }
    const sorted = [...counts.keys()].sort((a, b) => {
        return counts.get(b) - counts.get(a);
    });

    if (part === 1)
        return sorted[0] * sorted[1] * sorted[2];
    return sorted.at(-1) * sorted.at(-2) * sorted.at(-3);
}

run(__filename, solve);
