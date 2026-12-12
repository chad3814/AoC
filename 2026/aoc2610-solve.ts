import { AdditionalInfo, NotImplemented } from 'aoc-copilot';
import { Maze, MazeNode } from '../utils/maze';
import { Point } from '../utils/point';
import { NumericDefaultMap } from '../utils/default-map';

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
                        const safe = maze.getNode(Point.p(maze.width - 2, maze.height - 2));
                        if (!safe) {
                            throw new Error(`Couldn't find safe value in ${maze}`);
                        }

                        const start = maze.getNode(Point.p(1, 1));
                        if (!start) {
                            throw new Error(`Couldn't find start value in ${maze}`);
                        }
                        const ret = maze.dijkstra(start, safe);
                        const dist = ret.distances.get(safe);
                        if (dist == Number.POSITIVE_INFINITY) {
                            throw new Error(`Couldn't find path from start ${start.point} to safe ${safe.point} in\n${maze}`);
                        }
                        return dist;
                    }
                ).reduce((t, c) => t! + c!, 0);
                return total * groupTotal!;
            }, 1
        );
    }

    const key = (nodes: MazeNode[]): string => {
        return nodes.map(
            n => `${n.point.toString()}`
        ).join(':');
    };
    const h = (node: MazeNode[], distances: Map<MazeNode, number>[]): number => {
        return Math.max(...node.map(
            (n, i) => distances[i]!.get(n) ?? 0
        ));
    };
    type QueueItem = {pri: number, cost: number, path: string, locations: MazeNode[]};
    const getCheapest = (queue: QueueItem[]): QueueItem => {
        queue.sort(
            (b, a) => a.pri === b.pri ? a.cost - b.cost : a.pri - b.pri
        );
        return queue.pop()!;
    }

    const paths: string[] = groups.map(
        group => {
            const start = Array.from({ length: group.length }, (_, i) => group[i]!.getNode(Point.p(1, 1)!)!)!;
            const safe = Array.from({ length: group.length }, (_, i) => group[i]!.getNode(Point.p(group[i]!.width - 2, group[i]!.height - 2)));
            const distances = group.map(
                (maze, i) => {
                    return maze.dijkstra(safe[i]!).distances;
                }
            );
            const best = new NumericDefaultMap<string>(Number.POSITIVE_INFINITY, [[key(start), 0]]);
            const queue: QueueItem[] = [
                {pri: h(start, distances), cost: 0, path: '', locations: start}
            ];
            while (queue.length > 0) {
                const {cost, path, locations} = getCheapest(queue);
                if (cost > best.get(key(locations))) continue;
                if (locations.every(
                    (loc, i) => loc === safe[i]!
                )) return path;

                for (const d of ['U','L','D','R'] as ('U'|'L'|'D'|'R')[]) {
                    const locs = locations.map(
                        loc => loc.directionalExits[d] == null ? loc : loc.exits[loc.directionalExits[d]]?.node ?? loc
                    );
                    const k = key(locs);
                    if (cost + 1 < best.get(k)) {
                        best.set(k, cost + 1);
                        queue.push({
                            pri: cost + 1 + h(locs, distances), cost: cost + 1, path: path + d, locations: locs
                        });
                    }
                }
            }
            throw new Error('no path for group');
        }
    );
    return paths.reduce((a, b) => a * b.length, 1);
    throw new NotImplemented('');
}
