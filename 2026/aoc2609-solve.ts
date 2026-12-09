import { AdditionalInfo, NotImplemented } from 'aoc-copilot';

type Trace = '|' | '-' | 'F' | '7' | 'L' | 'J';
type Spot = Trace | '#' | '.';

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

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const board: Spot[][] = [];
    for (const line of input) {
        board.push(line.trim().split('') as Spot[]);
    }

    // line the board with obstructions
    for (const row of board) {
        row.unshift('#');
        row.push('#');
    }
    board.unshift('#'.repeat(board[0]!.length).split('') as Spot[]);
    board.push('#'.repeat(board[0]!.length).split('') as Spot[]);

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
    board.shift();
    board.pop();
    for (const row of board) {
        row.shift();
        row.pop();
    }
    let total = 0;
    for (let y = 0; y < board.length; y++) {
        for (let x = 0; x < board[y]!.length; x++) {
            total += BASE_COST[board[y]![x]!] + BASE_COST[board[y]![x]!] * (x * 1000 + y);
        }
    }

    // console.log(board.map(r => r.join('')).join('\n'));
    if (part === 1)
        return total;

    throw new NotImplemented('');
}
