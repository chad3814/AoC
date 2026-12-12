import { DefaultMap } from "./default-map";
import { Direction, OppositeDirection } from "./direction";
import { IdClass } from "./id";
import { LinkedList } from "./list-class";
import { Memoable, memoize } from "./memoize";
import { Point } from "./point";

export type MazeNodeExit = {
    node: MazeNode;
    cost: number;
};
export class MazeNode extends IdClass implements Memoable {
    constructor(
        public value: string,
        public readonly point: Point,
        public facing: Direction = Direction.NORTH
    ) {
        super();
    }

    public exits: MazeNodeExit[] = [];
    public directionalExits: {
        U?: number | undefined;
        L?: number | undefined;
        D?: number | undefined;
        R?: number | undefined;
    } = {};

    public visited = false;

    toMemo() {
        return `{mz${this.point};${this.facing}}`;
    }
};

export type DijkstraReturn = {
    distances: Map<MazeNode, number>;
    previous: Map<MazeNode, MazeNode[]>;
};

type DirPoint = ['U'|'L'|'D'|'R', Point];
function getSurroundingPoints(x: number, y: number): [DirPoint, DirPoint, DirPoint, DirPoint] {
    return [
        ['U', Point.p(x, y-1)],
        ['L', Point.p(x-1, y)],
        ['D', Point.p(x, y+1)],
        ['R', Point.p(x+1, y)],
    ];
}
export class Maze extends LinkedList<MazeNode> implements Memoable {
    get width() { return this._width; }
    get height() { return this._height; }

    constructor(lines: string[], weighted = true, impassable = '#') {
        super();
        this._height = lines.length;
        this._width = lines[0]!.length;
        this._isWeighted = weighted;
        this._impassable = impassable;

        if (weighted)
            this.parseWeighted(lines, impassable);
        else
            this.parseUnweighted(lines, impassable);
    }

    @memoize(1)
    getNode(point: Point): MazeNode|null {
        return this.find(
            node => node.value.point === point
        )?.value ?? null;
    }

    @memoize(1)
    validPoint(point: Point): boolean {
        if (
            point.x < 0 ||
            point.y < 0 ||
            point.x >= this.width ||
            point.y >= this.height
        ) return false;
        return true;
    }

    @memoize<Maze, [MazeNode, MazeNode?], DijkstraReturn>(2)
    dijkstra(start: MazeNode, end?: MazeNode): DijkstraReturn {
        const distances = new DefaultMap<MazeNode, number>(Number.POSITIVE_INFINITY);
        const unvisited = new Set<MazeNode>(this.values());
        const previous = new Map<MazeNode, MazeNode[]>();
        distances.set(start, 0);
        while (true) {
            if (unvisited.size === 0) {
                return {distances, previous};
            }
            const node = getSmallest(unvisited, distances);
            if (!node) {
                throw new Error(`No smallest node, but unvisited isn't empty!`);
            }
            const distance = distances.get(node);
            if (
                (end && node === end) ||
                distance === Number.POSITIVE_INFINITY
            ) {
                return {distances, previous};
            }

            for (const exit of node.exits) {
                const current = distances.get(exit.node);
                if (distance + exit.cost < current) {
                    distances.set(exit.node, distance + exit.cost);
                    previous.set(exit.node, [node]);
                } else if (distance + exit.cost === current) {
                    const prevs = previous.get(exit.node)!;
                    prevs.push(node);
                }
            }
            unvisited.delete(node);
        }
    }

    @memoize(2)
    reverseDijkstra(start: MazeNode, end?: MazeNode) {
        const distances = new DefaultMap<MazeNode, number>(Number.NEGATIVE_INFINITY);
        const unvisited = new Set<MazeNode>(this.values());
        const previous = new Map<MazeNode, MazeNode[]>();
        distances.set(start, 0);
        while (true) {
            if (unvisited.size === 0) {
                return {distances, previous};
            }
            const node = getLargest(unvisited, distances);
            if (!node) {
                throw new Error(`No largest node, but unvisited isn't empty!`);
            }
            const distance = distances.get(node);
            if (
                (end && node === end) ||
                distance === Number.NEGATIVE_INFINITY
            ) {
                return {distances, previous};
            }

            for (const exit of node.exits) {
                const current = distances.get(exit.node);
                if (distance + exit.cost > current) {
                    distances.set(exit.node, distance + exit.cost);
                    previous.set(exit.node, [node]);
                } else if (distance + exit.cost === current) {
                    const prevs = previous.get(exit.node)!;
                    prevs.push(node);
                }
            }
            unvisited.delete(node);
        }
    }

    public override toString(): string {
        let lines: string[] = [];
        for (let y = 0; y < this._height; y++) {
            let line = '';
            for (let x = 0; x < this._width; x++) {
                const n = this.getNode(Point.p(x, y));
                if (n) {
                    line += n.value;
                } else {
                    line += this._impassable;
                }
            }
            lines.push(line);
        }
        return lines.join('\n');
    }

    public toMemo(): string {
        return `m{${this.width},${this.height},${this.length},${this._isWeighted},[${this.head?.value.toMemo()},${this.tail?.value.toMemo()}]}`;
    }

    private _width: number;
    private _height: number;
    private _isWeighted: boolean;
    private _impassable: string;

    private parseWeighted(lines: string[], impassable: string) {
        for (let y = 0; y < lines.length; y++) {
            const line = lines[y]!;
            for (let x = 0; x < line.length; x++) {
                const value = line[x]!;
                if (value === impassable) continue;
                for(const facing of [Direction.NORTH, Direction.EAST, Direction.SOUTH, Direction.WEST]) {
                    const node: MazeNode = new MazeNode(value, Point.p(x, y), facing);
                    this.append(node);
                }
            }
        }
        let count = 0;
        for (const {value: node} of this) {
            const {facing, point} = node;
            const {x, y} = point;
            for(const [exiting, point] of [
                [Direction.NORTH, Point.p(x, y - 1)],
                [Direction.EAST, Point.p(x + 1, y)],
                [Direction.SOUTH, Point.p(x, y + 1)],
                [Direction.WEST, Point.p(x - 1, y)]
            ] as [Direction, Point][]) {
                if (
                    validMazePoint(lines, point) &&
                    lines[point.y]![point.x] !== impassable
                ) {
                    const en = this.find(
                        ({value}) => value.point === point && value.facing === exiting
                    );
                    if (!en) {
                        throw new Error('Missing Node');
                    }
                    const exitNode = en.value;
                    count++;
                    if (facing === exiting) {
                        node.exits.push({
                            node: exitNode,
                            cost: 1,
                        });
                    } else if (OppositeDirection[facing] === exiting) {
                        node.exits.push({
                            node: exitNode,
                            cost: 2001,
                        });
                    } else {
                        node.exits.push({
                            node: exitNode,
                            cost: 1001,
                        });
                    }
                }
            }
        }
    }

    private parseUnweighted(lines: string[], impassable: string) {
        for (let y = 0; y < lines.length; y++) {
            const line = lines[y]!;
            for (let x = 0; x < line.length; x++) {
                const value = line[x]!;
                if (value === impassable) continue;
                const node: MazeNode = new MazeNode(value, Point.p(x, y));
                this.append(node);
            }
        }
        for (const {value: node} of this) {
            const {point} = node;
            for (const [dir, p] of getSurroundingPoints(point.x, point.y)) {
                if (
                    validMazePoint(lines, p) &&
                    lines[p.y]![p.x] !== impassable
                ) {
                    const exitNode = this.getNode(p);
                    if (!exitNode) {
                        throw new Error('Missing Node');
                    }
                    const idx = node.exits.length;
                    node.exits.push({
                        node: exitNode,
                        cost: 1,
                    });
                    node.directionalExits[dir] = idx;
                }
            }
        }
    }
}

export function validMazePoint(grid: string[], point: Point): boolean {
    if (
        point.x < 0 ||
        point.y < 0 ||
        point.y >= grid.length ||
        point.x >= grid[point.y]!.length
    ) return false;
    return true;
}

export function parseWeightedMaze(lines: string[], impassable = '#'): Maze {
    return new Maze(lines, true, impassable);
}

export function parseUnweightedMaze(lines: string[], impassable = '#'): Maze {
    return new Maze(lines, false, impassable);
}

function getSmallest(unvisited: Set<MazeNode>, distances: DefaultMap<MazeNode, number>): MazeNode | undefined {
    const nodes = [...unvisited.keys()].sort(
        (a, b) => distances.get(a) - distances.get(b)
    );
    return nodes[0];
}

function getLargest(unvisited: Set<MazeNode>, distances: DefaultMap<MazeNode, number>): MazeNode | undefined {
    const nodes = [...unvisited.keys()].sort(
        (a, b) => distances.get(b) - distances.get(a)
    );
    return nodes[0];
}

export function dijkstra(nodes: Maze, start: MazeNode, end?: MazeNode) {
    return nodes.dijkstra(start, end);
}
