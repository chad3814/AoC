import { logger } from "aoc-copilot";
import { countOnes } from "../utils/count-ones";
import { memoize } from "../utils/memoize";

type AdditionalInfo = {
    [key: string]: string;
};

const RE = /\[(?<lights>[.#]+)\] (?<buttons>(\(\d+(,\d+)*\) )+) ?\{(?<joltages>\d+(,\d+)*)\}/u;

class Machine {
    constructor(public readonly desired: number, public readonly buttons: number[], public readonly joltages: number[], public readonly numericButtons: number[][]) {
        this.state = 0;
    }

    public get lights() {
        return this.state;
    }

    public toggle(lights: number) {
        this.state = this.state ^ lights;
    }

    public check(): boolean {
        return this.state === this.desired;
    }

    public reset() {
        this.state = 0;
    }

    public toString(): string {
        return `[${this.desired.toString(2).replaceAll('0', '.').replaceAll('1', '#')}] ${
            this.buttons.map(
                v => '(' + v.toString(2).replaceAll('0', '-').replaceAll('1', '!') + ')'
            ).join(' ')
        } {${this.joltages.join(', ')}}`;
    }

    public lightsToButtonCount(lights: number): number {
        // Try progressively larger button combinations
        for (let targetSize = 1; targetSize <= this.buttons.length; targetSize++) {
            let mask = (1 << targetSize) - 1;
            const limit = 1 << this.buttons.length;
            while (mask < limit) {
                // Press buttons indicated by the mask
                this.reset();
                for (let i = 0; i < this.buttons.length; i++) {
                    if (mask & (1 << i)) {
                        this.toggle(this.buttons[i]!);
                    }
                }

                if (this.state === lights) {
                    return targetSize;
                }

                // Gosper's hack: generate next mask with same popcount
                const c = mask & -mask;
                const r = mask + c;
                mask = (((r ^ mask) >>> 2) / c) | r;
            }
        }
        return -1;
    }

    private cache = new Map<string, number>();
    public joltTree(joltages: number[]): number {
        const key = joltages.join(',');
        let v = this.cache.get(key);
        if (!v) {
            v = this.joltTreeInner(joltages);
            this.cache.set(key, v);
        }
        return v;
    }

    private joltTreeInner(joltages: number[]): number {
        if (joltages.every(j => j === 0)) {
            return 0;
        }
        if (joltages.some(j => j < 0)) {
            throw new Error('negative joltage');
        }

        const desired = joltages.map(
            (v, i) => ((v % 2) << i)
        ).reduce(
            (v, i) => v + i
        );
        const counts: number[] = [];

        if (desired === 0) {
            counts.push(2 * this.joltTree(joltages.map(j => j/2)));
        }

        //console.log(`joltTree: ${desired.toString(2).padStart(joltages.length, '0').split('').reverse().join('')} - [ ${joltages.join(', ')} ]`);
        // Try progressively larger button combinations
        for (let targetSize = 1; targetSize <= this.buttons.length; targetSize++) {
            let mask = (1 << targetSize) - 1;
            const limit = 1 << this.buttons.length;
            while (mask < limit) {
                let state = 0;
                // Press buttons indicated by the mask
                for (let i = 0; i < this.buttons.length; i++) {
                    if (mask & (1 << i)) {
                        state ^= this.buttons[i]!
                    }
                }
                if (desired === state) {
                    const jolts = joltages.slice();
                    for (let i = 0; i < this.buttons.length; i++) {
                        if (mask & (1 << i)) {
                            for (let j = 0; j < jolts.length; j++) {
                                if (this.buttons[i]! & (1 << j)) {
                                    jolts[j]!--;
                                }
                            }
                        }
                    }
                    if (jolts.every(j => j >= 0)) {
                        counts.push(countOnes(mask) + 2 * this.joltTree(jolts.map(j => j / 2)));
                    }
                }

                // Gosper's hack: generate next mask with same popcount
                const c = mask & -mask;
                const r = mask + c;
                mask = (((r ^ mask) >>> 2) / c) | r;
            }
        }
        if (counts.length === 0) {
            return Number.POSITIVE_INFINITY;
        }
        return Math.min(...counts);
    }

    private state = 0;
}

// Helper: count number of 1-bits in a number
/*
function popcount(n: number): number {
    let count = 0;
    while (n) {
        count += n & 1;
        n >>= 1;
    }
    return count;
}
*/

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const machines: Machine[] = [];
    for (const line of input) {
        if (line.trim() === '') continue;
        const matches = line.match(RE);
        if (!matches?.groups?.['lights'] || !matches.groups['buttons'] || !matches.groups['joltages']) {
            console.error('line did not match', line);
            throw new Error('line did not match');
        }
        const lights = matches.groups['lights'].split('').map(l => l === '#');
        const desired = lights.map(
            (v, i) => v ? (1 << i) : 0
        ).reduce(
            (v, i) => v + i
        );

        const buttons: number[] = [];
        const numericButtons: number[][] = [];
        for (const buttonStr of matches.groups['buttons'].split(' ')) {
            if (!buttonStr || buttonStr.trim() === '') continue;
            const indexes = buttonStr.replace('(', '').replace(')', '').split(',').map(Number);
            numericButtons.push(indexes);
            buttons.push(indexes.map(
                i => 1 << i
            ).reduce(
                (v, i) => v + i
            ));
        }
        const joltages = matches.groups['joltages'].split(',').map(Number);
        machines.push(new Machine(desired, buttons, joltages, numericButtons));
    }
    let total = 0;
    if (part === 1) {
        for (const machine of machines) {
            const count = machine.lightsToButtonCount(machine.desired);
            if (count < 0) {
                throw new Error('failed to find button combo');
            }
            total += count;
        }
        return total;
    }

    for (let i = 0; i < machines.length; i++) {
        const machine = machines[i]!;
        console.log(`machine ${i}`);
        const joltages = machine.joltages.slice();
        const count = machine.joltTree(joltages);
        console.log(`::: Total ${count} :::\n`);
        total += count;
    }
    return total;
}
