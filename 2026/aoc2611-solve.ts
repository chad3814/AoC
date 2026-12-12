import { AdditionalInfo } from 'aoc-copilot';
import { NumericDefaultMap } from '../utils/default-map';

enum Op {
    add,
    sub,
}

enum Compare {
    less,
    greater,
}

type Instruction = {
    op: Op,
    operand: number;
    conditional: {
        comparator: Compare;
        operand: number;
    } | undefined;
};

function instructionToString(instr: Instruction): string {
    let str: string[] = ['acc ='];
    if (instr.op === Op.add) 
        str.push(`acc + ${instr.operand}`);
    else
        str.push(`${instr.operand} - acc`);
    if (instr.conditional) {
        str.push(`if acc`);
        if (instr.conditional.comparator === Compare.less)
            str.push(`< ${instr.conditional.operand}`);
        else
            str.push(`> ${instr.conditional.operand}`);
    }
    return str.join(' ');
}

function reverseOp(bound: Bounds, op: Op, operand: number): void {
    let min = bound.min;
    let max = bound.max;
    if (op === Op.add) {
        min = min - operand;
        max = max - operand;
    } else {
        min = operand - bound.max;
        max = operand - bound.min;
    }
    bound.min = min;
    bound.max = max;
}

function forwardOp(bound: Bounds, op: Op, operand: number): void {
    let min = bound.min;
    let max = bound.max;
    if (op === Op.add) {
        min += operand;
        max += operand;
    } else {
        min = operand - bound.max;
        max = operand - bound.min;
    }
    bound.min = min;
    bound.max = max;
}

function reverseInstruction(bounds: Bounds[], instr: Instruction): Bounds[] {
    if (!instr.conditional) {
        for (const bound of bounds) {
            reverseOp(bound, instr.op, instr.operand);
        }
        return bounds;
    }
    let newBounds: Bounds[] = [];
    for (const bound of bounds) {
        const ran = {min: bound.min, max: bound.max};
        reverseOp(ran, instr.op, instr.operand);
        if (instr.conditional.comparator === Compare.less) {
            ran.max = Math.min(ran.max, instr.conditional.operand);
        } else {
            ran.min = Math.max(ran.min, instr.conditional.operand);
        }
        if (ran.min <= ran.max) {
            newBounds.push(ran);
        }
        const skipped = {min: bound.min, max:bound.max};
        if (instr.conditional.comparator === Compare.less) {
            skipped.min = Math.max(instr.conditional.operand, skipped.min);
        } else {
            skipped.max = Math.min(instr.conditional.operand, skipped.max);
        }
        if (skipped.min <= skipped.max) {
            newBounds.push(skipped);
        }
    }

    return newBounds;
}

function boundsCount(newBounds: Bounds[]): Bounds[] {
    newBounds = newBounds.reduce(
    (bounds: Bounds[], a: Bounds) => {
        for (const b of bounds) {
            if (a.min == b.min && a.max === b.max) {
                b.count! += a.count!;
                return bounds;
            }
        }
        bounds.push(a);
        return bounds;
    }, []);

    const nums = new NumericDefaultMap<number>(0);
    for (const bound of newBounds) {
        nums.increment(bound.min, bound.count!);
        nums.decrement(bound.max + 1, bound.count!);
    }
    const points = [...nums.keys()].sort((a, b) => a - b);
    const ret: Bounds[] = [];
    let tot = 0;
    for (let i = 0; i < points.length - 1; i++) {
        tot += nums.get(points[i]!)!;
        if (tot !== 0)
            ret.push({min: points[i]!, max: points[i + 1]! - 1, count: tot});
    }

    return ret;
}

function forwardInstruction(bounds: Bounds[], instr: Instruction): Bounds[] {
    console.log(`instruction: ${instructionToString(instr)}`);
    if (!instr.conditional) {
        for (const bound of bounds) {
            forwardOp(bound, instr.op, instr.operand);
        }
        return bounds;
    }
    let newBounds: Bounds[] = [];
    for (const bound of bounds) {
        console.log(`  bounds: ${bound.min}, ${bound.max}, ${bound.count!}`);
        const ran = {min: bound.min, max: bound.max, count: bound.count!};
        if (instr.conditional.comparator === Compare.less) {
            ran.max = Math.min(bound.max, instr.conditional.operand - 1);
        } else {
            ran.min = Math.max(bound.min, instr.conditional.operand + 1);
        }
        forwardOp(ran, instr.op, instr.operand);
        console.log(`  ran: ${ran.min}, ${ran.max}`);
        if (ran.min <= ran.max) {
            newBounds.push(ran);
        }

        const skipped = {min: bound.min, max:bound.max, count: bound.count!};
        if (instr.conditional.comparator === Compare.less) {
            skipped.min = Math.max(instr.conditional.operand,  bound.min);
        } else {
            skipped.max = Math.min(instr.conditional.operand, bound.max);
        }
        console.log(`  skipped: ${skipped.min}, ${skipped.max}`);
        if (skipped.min <= skipped.max) {
            newBounds.push(skipped);
        }
    }
    return boundsCount(newBounds);
}

// acc = acc + 48 if acc < 460
const RE = /^acc = ((acc (?<op>[+]) (?<operand>-?\d+))|((?<operand>-?\d+) (?<op>-) acc))( if acc (?<comp>[<>]) (?<comp_operand>-?\d+))?$/u;

type Bounds = {
    min: number;
    max: number;
    count?: number;
};

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const instructions: Instruction[] = [];
    for (const line of input) {
        if (line.trim() === '') continue;
        const match = line.trim().match(RE);
        if (!match) {
            throw new Error(`RE failed: "${line}"`)
        }
        if (!match.groups?.['op']) {
            throw new Error(`No op "${line}"`);
        }
        instructions.push({
            op: match.groups['op'] === '+' ? Op.add : Op.sub,
            operand: parseInt(match.groups['operand']!, 10),
            conditional: !match.groups['comp'] ? undefined : ({
                comparator: match.groups['comp'] === '<' ? Compare.less : Compare.greater,
                operand: parseInt(match.groups['comp_operand']!, 10),
            }),
        });
    }

    if (part === 1) {
        let acc = 2026
        for (let i = 0; i < instructions.length; i++) {
            const instr = instructions[i]!;
            if (instr.conditional) {
                if (instr.conditional.comparator === Compare.less && acc >= instr.conditional.operand) continue;
                if (instr.conditional.comparator === Compare.greater && acc <= instr.conditional.operand) continue;
            }
            if (instr.op === Op.add) acc += instr.operand;
            if (instr.op === Op.sub) acc = instr.operand - acc;
        }
        return acc;
    }

    instructions.reverse();
    let bounds: Bounds[] = [{min: 2026, max: 2026}];
    for (const instr of instructions) {
        bounds = reverseInstruction(bounds, instr);
        bounds = [bounds.reduce(
            (a, b) => ({min: Math.min(a.min, b.min), max: Math.max(a.max, b.max), count: 1})
        )];
    }
    instructions.reverse();
    console.log(`lower and upper bounds: ${bounds[0]!.min}, ${bounds[0]!.max}`);
    for (const instr of instructions) {
        bounds = forwardInstruction(bounds, instr);
        bounds = boundsCount(bounds);
        console.log(`bounds: [ ${bounds.map(
            b => `{ ${b.min}, ${b.max}, ${b.count!} }`
        ).join(', ')} ]`);
    }

    console.log(`Bounds: [\n${bounds.sort((a, b) => a.min - b.min).map(b => `  { min: ${b.min}, max: ${b.max}, count: ${b.count!} }`).join('\n')}\n]`);

    for (const b of bounds) {
        if (b.min <= 2026 && 2026 <= b.max) {
            return b.count!;
        }
    }
    return 0;
}
