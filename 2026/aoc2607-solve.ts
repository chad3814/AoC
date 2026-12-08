import { AdditionalInfo, NotImplemented } from 'aoc-copilot';
import type { Equation } from '../utils/gauss';
import { solveLinear } from '../utils/gauss';

const RE_AT = /^(?<id>[A-Z]+) is at (?<x>\d+),(?<y>\d+)$/u;
const RE_FROM = /^(?<id>[A-Z]+) is (?<xo>[+-]\d+),(?<yo>[+-]\d+) from (?<fromId>[A-Z]+)$/u;
const RE_BETWEEN = /^(?<id>[A-Z]+) is between (?<id1>[A-Z]+) and (?<id2>[A-Z]+)$/u;

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const equationsX: Equation[] = [];
    const equationsY: Equation[] = [];

    for (const line of input) {
        if (line === '') continue;
        let match = line.match(RE_AT);
        if (match && match.groups?.['id'] && match.groups['x'] && match.groups['y']) {
            equationsX.push({
                coeffs: new Map([[match.groups['id'], 1]]),
                constant: parseInt(match.groups['x'], 10)
            });
            equationsY.push({
                coeffs: new Map([[match.groups['id'], 1]]),
                constant: parseInt(match.groups['y'], 10)
            });
            continue;
        }

        match = line.match(RE_FROM);
        if (match && match.groups?.['id'] && match.groups['xo'] && match.groups['yo'] && match.groups['fromId']) {
            equationsX.push({
                coeffs: new Map([
                    [match.groups['id'], 1],
                    [match.groups['fromId'], -1],
                ]),
                constant: parseInt(match.groups['xo'], 10)
            });
            equationsY.push({
                coeffs: new Map([
                    [match.groups['id'], 1],
                    [match.groups['fromId'], -1],
                ]),
                constant: parseInt(match.groups['yo'], 10)
            });
            continue;
        }

        match = line.match(RE_BETWEEN);
        if (match && match.groups?.['id'] && match.groups['id1'] && match.groups['id2']) {
            equationsX.push({
                coeffs: new Map([
                    [match.groups['id'], 2],
                    [match.groups['id1'], -1],
                    [match.groups['id2'], -1]
                ]),
                constant: 0,
            });
            equationsY.push({
                coeffs: new Map([
                    [match.groups['id'], 2],
                    [match.groups['id1'], -1],
                    [match.groups['id2'], -1]
                ]),
                constant: 0,
            });
            continue;
        }
        throw new Error(`line didn't match any RE: ${line}`);
    }

    let targetId = 'X';
    if (part === 1) {
        targetId = 'SHOVEL';
    }

    const x = solveLinear(equationsX);
    const y = solveLinear(equationsY);
    return `${x.get(targetId)},${y.get(targetId)}`;
}
