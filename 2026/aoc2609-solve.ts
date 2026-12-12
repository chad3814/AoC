import { AdditionalInfo } from "aoc-copilot";

type Trace = '|' | '-' | 'F' | '7' | 'L' | 'J';
type Spot = Trace | '#' | '.';
type Board = Spot[][];

// const isTrace = (s: Spot) => s === '|' || s === '-' || s === 'F' || s === '7' || s === 'L' || s ==='J';

const botConn = (s: Spot): boolean => s === '|' || s === 'F' || s === '7';
const rgtConn = (s: Spot): boolean => s === '-' || s === 'F' || s === 'L';
const lftConn = (s: Spot): boolean => s === '-' || s === '7' || s === 'J';
const topConn = (s: Spot): boolean => s === '|' || s === 'L' || s === 'J';

const botBlock = (s: Spot): boolean => s === '#' || s === '-' || s === 'L' || s === 'J';
const rgtBlock = (s: Spot): boolean => s === '#' || s === '|' || s === '7' || s === 'J';
const lftBlock = (s: Spot): boolean => s === '#' || s === '|' || s === 'F' || s === 'L';
const topBlock = (s: Spot): boolean => s === '#' || s === '-' || s === 'F' || s === '7';

const BASE_COST: Record<Spot, number> = {
    '#': 0,
    '.': 0,
    '|': 2,
    '-': 3,
    'F': 5,
    '7': 7,
    'L': 11,
    'J': 13,
};


enum Edge {
    off = 0,
    on,
    unknown,
};
const OFF = Edge.off;
const ON = Edge.on;
const UNK = Edge.unknown;

// order is top-left-bottom-right
const TraceConnections: Record<Trace, [boolean, boolean, boolean, boolean]> = {
    '|': [true, false, true, false],
    '-': [false, true, false, true],
    'F': [false, false, true, true],
    '7': [false, true, true, false],
    'L': [true, false, false, true],
    'J': [true, true, false, false],
};

type State = {
    edges: Int8Array;
    pathEnds: Int32Array;
    onCount: number;
}

function addBorder(board: Board) {
    board.unshift(Array.from({ length: board[0]!.length }, () => '#'));
    board.push(Array.from({ length: board[0]!.length }, () => '#'));
    board.forEach(row => { row.unshift('#'); row.push('#')});
}

function removeBorder(board: Board) {
    board.shift();
    board.pop();
    board.forEach(row => { row.shift(); row.pop(); });
}

function part1(board: Board) {
    addBorder(board);
    let placed = 0;
    do {
        placed = 0;
        for (let y = 1; y < board.length - 1; y++) {
            for (let x = 1; x < board[y]!.length - 1; x++) {
                if (board[y]![x]! !== '.') continue;

                // find all spots where two traces adjoin
                if (botConn(board[y-1]![x]!)) {
                    if (rgtConn(board[y]![x-1]!)) {
                        board[y]![x]! = 'J';
                        placed++;
                        continue;
                    }
                    if (topConn(board[y+1]![x]!)) {
                        board[y]![x]! = '|';
                        placed++;
                        continue;
                    }
                    if (lftConn(board[y]![x+1]!)){
                        board[y]![x]! = 'L';
                        placed++;
                        continue;
                    }
                }
                if (rgtConn(board[y]![x-1]!)) {
                    if (topConn(board[y+1]![x]!)) {
                        board[y]![x]! = '7';
                        placed++;
                        continue;
                    }
                    if (lftConn(board[y]![x+1]!)) {
                        board[y]![x]! = '-';
                        placed++;
                        continue;
                    }
                }
                if (topConn(board[y+1]![x]!)) {
                    if (lftConn(board[y]![x+1]!)) {
                        board[y]![x]! = 'F';
                        placed++;
                        continue;
                    }
                }

                // find all corners
                if (botBlock(board[y-1]![x]!)) {
                    if (rgtBlock(board[y]![x-1]!)) {
                        board[y]![x]! = 'F';
                        placed++;
                        continue;
                    }
                    if (topBlock(board[y+1]![x]!)) {
                        board[y]![x]! = '-';
                        placed++;
                        continue;
                    }
                    if (lftBlock(board[y]![x+1]!)) {
                        board[y]![x]! = '7';
                        placed++;
                        continue;
                    }
                }
                if (rgtBlock(board[y]![x-1]!)) {
                    if (topBlock(board[y+1]![x]!)) {
                        board[y]![x]! = 'L';
                        placed++;
                        continue;
                    }
                    if (lftBlock(board[y]![x+1]!)) {
                        board[y]![x]! = '|';
                        placed++;
                        continue;
                    }
                }
                if (topBlock(board[y+1]![x]!)) {
                    if (lftBlock(board[y]![x+1]!)) {
                        board[y]![x]! = 'J';
                        placed++;
                        continue;
                    }
                }
            }
        }
    } while (placed !== 0);
    removeBorder(board);
}

function part2(board: Board) {
    const width  = board[0]!.length;
    const height = board.length;

    const horzConnId = (x: number, y: number) => y * (width - 1) + x;
    const vertConnId = (x: number, y: number) => height * (width - 1) + y * width + x;
    const edgeCount = height * (width - 1) + (height - 1) * width;

    // edge order is top, left, bottom, right; -1 means it's a border
    const cellEdgeIds = new Int32Array(width * height * 4).fill(-1);
    // 2*e is the id of the cell on one side of edge e and 2e+1 is the id of
    // the cell on the other side
    const edgeCellIds = new Int32Array(edgeCount * 2);

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const c = width * y + x;
            if (y > 0) cellEdgeIds[c * 4] = vertConnId(x, y - 1);
            if (x > 0) cellEdgeIds[c * 4 + 1] = horzConnId(x - 1, y);
            if (y < height - 1) {
                cellEdgeIds[c * 4 + 2] = vertConnId(x, y);
                edgeCellIds[vertConnId(x, y) * 2] = c;
                edgeCellIds[vertConnId(x, y) * 2 + 1] = c + width;
            }
            if (x < width - 1) {
                cellEdgeIds[c * 4 + 3] = horzConnId(x, y);
                edgeCellIds[horzConnId(x, y) * 2] = c;
                edgeCellIds[horzConnId(x, y) * 2 + 1] = c + 1;
            }
        }
    }

    const connNeeded = new Int8Array(width * height);
    let totalTraceCells = 0;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const c = width * y + x;
            if (board[y]![x]! === '#') {
                connNeeded[c] = 0;
            } else {
                connNeeded[c] = 2;
                totalTraceCells++;
            }
        }
    }

    let queue: number[] = [];
    const set = (state: State, edgeId: number, value: Edge): boolean => {
        if (state.edges[edgeId] === value) return true;
        if (state.edges[edgeId] !== UNK) {
            // console.log('edge', edgeId, "isn't UNK:", state.edges[edgeId]);
            return false;
        }
        state.edges[edgeId] = value;
        const a = edgeCellIds[2 * edgeId]!, b = edgeCellIds[2 * edgeId + 1]!;

        if (value === ON) {
            const pathEndA = state.pathEnds[a]!, pathEndB = state.pathEnds[b]!;
            if (pathEndA === b) {
                // closed the loop
                if (state.onCount + 1 !== totalTraceCells) {
                    // console.log('loop closed, but not all traces filled');
                    return false;
                }
            } else {
                // update the path endings
                state.pathEnds[pathEndA] = pathEndB;
                state.pathEnds[pathEndB] = pathEndA;

                // are they next to each other?
                for (let d = 0; d < 4; d++) {
                    const edgeDId = cellEdgeIds[pathEndA * 4 + d]!;
                    if (
                        edgeDId >= 0 &&
                        state.edges[edgeDId] === UNK &&
                        (
                            edgeCellIds[2 * edgeDId] === pathEndB ||
                            edgeCellIds[2 * edgeDId + 1] === pathEndB
                        ) &&
                        state.onCount + 2 !== totalTraceCells
                    ) {
                        if (!set(state, edgeDId, OFF)) {
                            // console.log('loop might be closed, but OFF failed');
                            return false;
                        }
                    }
                }
            }
            state.onCount++;
        }
        queue.push(a, b);
        return true;
    };

    let initState: State = { edges: new Int8Array(edgeCount).fill(UNK), pathEnds: new Int32Array(width * height), onCount: 0};
    for (let c = 0; c < width * height; c++)
        initState.pathEnds[c] = c;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const c = y * width + x;
            const ch = board[y]![x]!;
            if (ch === '.') continue;
            const connections = ch === '#' ? [false, false, false, false] : TraceConnections[ch]!;

            for (let d = 0; d < 4; d++) {
                const edgeDId = cellEdgeIds[c * 4 + d]!;
                if (edgeDId < 0) {
                    if (connections[d]) {
                        // connection off the board
                        // console.log('connection off the board');
                        return null;
                    }
                    continue;
                }
                if (!set(initState, edgeDId, connections[d] ? ON : OFF)) {
                    // console.log('failed to set an edge in the initial state');
                    return null;
                }
            }
        }
    }

    let guesses = 0;
    const propagate = (state: State): boolean => {
        while (queue.length > 0) {
            const c = queue.pop()!;
            let onCount = 0, unkCount = 0;
            for (let d = 0; d < 4; d++) {
                const edgeDId = cellEdgeIds[c * 4 + d]!;
                if (edgeDId < 0) continue;
                if (state.edges[edgeDId] === ON) {
                    onCount++;
                } else if (state.edges[edgeDId] === UNK) {
                    unkCount++;
                }
            }
            const n = connNeeded[c]!;
            if (onCount > n || (onCount + unkCount) < n) {
                // console.log(`onCount (${onCount}) > n (${n}) || (onCount + unkCount (${unkCount}) < n)`);
                queue.length = 0;
                return false;
            }
            if (unkCount === 0) continue;

            const fill = onCount === n ? OFF : onCount + unkCount === n ? ON : UNK;
            if (fill === UNK) {
                // can't fill in the rest
                continue;
            }
            for (let d = 0; d < 4; d++) {
                const edgeDId = cellEdgeIds[c * 4 + d]!;
                if (
                    edgeDId >= 0 &&
                    state.edges[edgeDId] === UNK &&
                    !set(state, edgeDId, fill)
                ) {
                    // console.log('a fill failed');
                    queue.length = 0;
                    return false;
                }
            }
        }
        return true;
    };
    const dfs = (state: State): State|null => {
        if (!propagate(state)) {
            // console.log('propagate failed');
            return null;
        }
        // branch on an unknown edge at a path end
        let bestId = -1, bestUnk = 5;
        for (let c = 0; c < width * height && 2 < bestUnk; c++) {
            if (connNeeded[c] !== 2) continue;
            let onCount = 0, unkCount = 0, firstUnkId = -1;
            for (let d = 0; d < 4; d++) {
                const edgeDId = cellEdgeIds[c * 4 + d]!;
                if (edgeDId < 0) continue;
                if (state.edges[edgeDId] === ON) {
                    onCount++;
                } else if (state.edges[edgeDId] === UNK) {
                    unkCount++;
                    if (firstUnkId < 0) {
                        firstUnkId = edgeDId;
                    }
                }
            }
            if (
                unkCount > 0 &&
                (onCount === 1 ? unkCount : unkCount + 2) < bestUnk
            ) {
                bestUnk = onCount === 1 ? unkCount : unkCount + 2;
                bestId = firstUnkId;
            }
        }
        if (bestId < 0) {
            // console.log('no bestId', state.onCount, totalTraceCells);
            return state.onCount === totalTraceCells ? state : null;
        }

        // do some guessing
        for (const choice of [ON, OFF]) {
            guesses++;
            const s: State = {
                edges: state.edges.slice(),
                pathEnds: state.pathEnds.slice(),
                onCount: state.onCount,
            };
            if (!set(s, bestId, choice)) {
                queue.length = 0;
                continue;
            }
            const recur = dfs(s);
            // console.log('done recurring');
            if (recur) return recur;
        }
        // console.log('tried guessing and failed');
        return null;
    };

    const done = dfs(initState);
    if (!done) {
        throw new Error(`couldn't figure out traces`);
    }
    let cost = 0;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const c = y * width + x;
            if (connNeeded[c] === 0) continue;
            const has = [0, 1, 2, 3].map(d => cellEdgeIds[c * 4 + d]! >= 0 && done.edges[cellEdgeIds[c * 4 + d]!] === ON);
            const trace = Object.entries(TraceConnections).find(
                ([_, bs]) => bs.every(
                    (b, i) => b === has[i]
                )
            )![0] as Trace;
            cost += BASE_COST[trace] * (1 + y + 1000 * x);
        }
    }
    return {cost, guesses};
}

function cost(board: Board): number {
    let total = 0;
    for (let y = 0; y < board.length; y++) {
        for (let x = 0; x < board[y]!.length; x++) {
            total += BASE_COST[board[y]![x]!] * (1 + y + x * 1000);
        }
    }
    return total;
}

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const board: Board = [];
    for (const line of input) {
        board.push(line.trim().split('') as Spot[]);
    }

    part1(board);
    if (part === 1) {
        return cost(board);
    }

    const res = part2(board);
    if (!res) {
        throw new Error('failed to build board');
    }
    console.log('built board in', res.guesses, 'guesses');
    return res.cost;
}
