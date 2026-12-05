import { argsToOptions, NotImplemented, Options, run } from "aoc-copilot";
import "dot-env";
import { DefaultMap, NumericDefaultMap } from "../utils/default-map";
import { comboG } from "../utils/combinations";
import { permutations } from "../utils/permutations";

type AdditionalInfo = {
    [key: string]: string;
};

type Digit = 0|1|2|3|4|5|6|7|8|9;

function isDigit(n: number): n is Digit {
    return Number.isInteger(n) && n >= 0 && n <= 9;
}

interface Button {
    compute(current: number): number;
    toString(): string;
}

class NumberButton implements Button {
    constructor(private value: Digit) {}
    compute(current: number): number {
        return current * 10 + this.value;
    }
    toString() { return `[${this.value}]`; }
};

class MultiplyButton implements Button {
    constructor (private value: Digit) {}
    compute(current: number): number {
        return current * this.value;
    }
    toString() {return `[*${this.value}]`;}
}

class DivideButton implements Button {
    constructor (private value: Digit) {}
    compute(current: number): number {
        return Math.floor(current / this.value);
    }
    toString() {return `[/${this.value}]`;}
}

class TransitionButton implements Button {
    constructor (private from: Digit, private to: Digit) {}
    compute(current: number): number {
        return parseInt(current.toString(10).replaceAll(this.from.toString(10), this.to.toString(10)), 10);
    }
    toString() {return `[${this.from}->${this.to}]`;}
}

class OctButton implements Button {
    compute(current: number): number {
        return parseInt(current.toString(8), 10);
    }
    toString() {return `[oct]`;}
}

class BackspaceButton implements Button {
    compute(current: number): number {
        return Math.floor(current / 10);
    }
    toString() {return `[bksp]`;}
}

function parseButton(inStr: string): Button {
    if (inStr === 'oct') return new OctButton();
    if (inStr === 'bksp') return new BackspaceButton();
    if (inStr[0] === '/') {
        const x = parseInt(inStr.substring(1), 10);
        if (!isDigit(x) || x === 0) {
            throw new Error(`Bad Divide Button ${inStr}`);
        }
        return new DivideButton(x);
    }
    if (inStr[0] === '*') {
        const x = parseInt(inStr.substring(1), 10);
        if (!isDigit(x)) {
            throw new Error(`Bad Multiple Button ${inStr}`);
        }
        return new MultiplyButton(x);
    }
    if (inStr.length === 1) {
        const x = parseInt(inStr, 10);
        if (!isDigit(x)) {
            throw new Error(`Bad Number Button ${inStr}`);
        }
        return new NumberButton(x);
    }
    const from = parseInt(inStr[0], 10);
    const to = parseInt(inStr.substring(inStr.length - 1), 10);
    if (!isDigit(from) || !isDigit(to)) {
        throw new Error(`Bad Transition Button ${inStr}`);
    }
    return new TransitionButton(from, to);
}

const BUTTON_RE = /\[(?<button>[^\]]+)\]/ug;

export async function solve(
    input: string[],
    part: number,
    test: boolean,
    additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const buttons: Button[] = [];
    const matches = input.join(' ').matchAll(BUTTON_RE);
    if (!matches) {
        throw new Error('Bad RE');
    }
    for (const b of matches) {
        if (!b.groups) {
            throw new Error('Bad RE');
        }
        buttons.push(parseButton(b.groups.button));
    }

    let numPresses = 0;
    const allValues = new Set<number>([0]);
    let onePress = new Set<number>([0]);
    const next = new Set<number>([0]);
    while (next.size > 0) {
        numPresses++;
        if (part === 1 && numPresses > 3) {
            break;
        }
        for (let b of buttons) {
            for (let val of onePress) {
                const nextVal = b.compute(val);
                if (
                    nextVal < 10000 &&
                    !allValues.has(nextVal)
                ) {
                    next.add(nextVal);
                }
            }
        }
        for (let val of next) allValues.add(val);
        onePress = next;
    }
    return [...allValues].reduce((a, b) => a + b);
}

const options: Options = argsToOptions(process.argv.splice(2));

run(__filename, solve, options/*, {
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
}*/);
