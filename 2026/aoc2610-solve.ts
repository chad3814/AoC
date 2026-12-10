import { AdditionalInfo, NotImplemented } from 'aoc-copilot';
import { Maze } from '../utils/maze';
import { Point } from '../utils/point';

type MazeGroup = Maze[];

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const groups: MazeGroup[] = [];
    let cutColumns: number[] | null = null;
    let currentGroup: string[][] | null = null;
    for (const line of input) {
        const cells = line.trim().split('');
        if (line === '') continue;

        if (cells.every(c => c === '#')) {
            // border wall
            if (currentGroup == null) {
                // top wall
                currentGroup = [];
                cutColumns = null;
            } else {
                // bottom wall
                currentGroup.forEach(m => m.push('#'.repeat(m[0]!.length)));
                groups.push([...currentGroup.map(g => {
                    return new Maze(g, false);
                })]);
                currentGroup = null;
            }
            continue;
        }
        if (cutColumns == null) {
            // first maze row below border wall
            const matches = [...line.matchAll(/@/ug)];
            if (matches.length === 0) {
                throw new Error(`bad input line after a wall '${line}'`);
            }
            cutColumns = matches.map(m => m.index - 1);
            cutColumns.shift();
            cutColumns.push(line.length);
            let prev = 0;
            for(const cut of cutColumns) {
                const row = line.slice(prev, cut + 1);
                currentGroup!.push(['#'.repeat(row.length)]);
                prev = cut;
            }
            // don't continue so that the line is processed normally
        }
        for (let prev = 0, i = 0; i < cutColumns.length; prev = cutColumns[i]!, i++) {
            const row = line.slice(prev, cutColumns[i]! + 1);
            currentGroup![i]!.push(row);
        }
    }

    if (part === 1) {
        return groups.reduce(
            (total, group) => {
                const groupTotal = group.map(
                    maze => {
                        const safe = maze.find(node => node.value.value === 'S');
                        if (!safe) {
                            throw new Error(`Couldn't find safe value in ${maze}`);
                        }
                        const start = maze.getNode(Point.p(1, 1));
                        if (!start) {
                            throw new Error(`Couldn't find start value in ${maze}`);
                        }
                        const ret = maze.dijkstra(start, safe.value);
                        const dist = ret.distances.get(safe.value);
                        if (dist == Number.POSITIVE_INFINITY) {
                            throw new Error(`Couldn't find path from start ${start.point} to safe ${safe.value.point} in\n${maze}`);
                        }
                        return dist;
                    }
                ).reduce((t, c) => t + c, 0);
                return total * groupTotal;
            }, 1
        );
    }

    throw new NotImplemented('');
}
