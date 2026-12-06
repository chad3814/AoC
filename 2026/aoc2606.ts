import { argsToOptions, Options, run, logger } from "aoc-copilot";
import { DefaultMap } from "../utils/default-map";
import { GraphNode, Graph } from "../utils/generic-graph";

type AdditionalInfo = {
    [key: string]: string;
};

type Node = GraphNode<number>;

const NODE_MAP = new Map<number, Node>;

function cornerToCorner(corners: Set<Node>, edges: Set<Node>, corner: Node, edge: Node): Node[] {
    const path: Node[] = [corner, edge];
    let prev = corner;
    while (!corners.has(edge)) {
        const exit = [...edge.exits].filter(e => e.node !== prev && (edges.has(e.node) || corners.has(e.node)));
        if (exit.length !== 1) {
            throw new Error('bad edge');
        }
        prev = edge;
        edge = exit[0]!.node;
        path.push(edge);
    }
    return path;
}

function getCoords(distanceMap: DefaultMap<Node, number>, xEdge: Node[], yEdge: Node[]): [number, number] {
    let d = distanceMap.get(xEdge[0]!);
    let x = 0;
    let y = 0;
    let p = d;
    // logger.log(`getCoords: x distance to corner: ${d}`)
    for (x = 1; x < xEdge.length; x++) {
        d = distanceMap.get(xEdge[x]!);
        // logger.log(`x d: ${d}`);
        if (d > p) {
            // logger.log(`${x} is bigger ${d} > ${p}`);
            break;
        }
        p = d;
    }
    x--;

    d = distanceMap.get(yEdge[0]!);
    p = d;
    // logger.log(`getCoords: y distance to corner: ${d}`);
    for (y = 1; y < yEdge.length; y++) {
        d = distanceMap.get(yEdge[y]!);
        // logger.log(`y d: ${d}`);
        if (d > p) {
            // logger.log(`${y} is bigger ${d} > ${p}`);
            break;
        }
        p = d;
    }
    y--;

    // logger.log(`getCoords: (${x}, ${y})`);
    return [x, y];
}

function rotateCoords(coords: [number, number], width: number): [number, number] {
    const y = coords[0];
    const x = width - coords[1] - 1;
    return [x, y];
}

function flipCoords(coords: [number, number], width: number): [number, number] {
    const x = width - coords[0] - 1;
    const y = coords[1];
    return [x, y];
}

/*
0--1--2--3
|  |  |  |
4--5--6--7
|  |  |  |
8--9--A--B
|  |  |  |
C--D--E--F

[0, 0] -> [3, 0]
[1, 1] -> [2, 1]
[2, 3] -> [0, 2]

C--8--4--0
|  |  |  |
D--9--5--1
|  |  |  |
E--A--6--2
|  |  |  |
F--B--7--3

[0, 1] -> [3, 1]
[2, 2] -> [1, 2]
[3, 3] -> [0, 3]
flip

0--4--8--C
|  |  |  |
1--5--9--D
|  |  |  |
2--6--A--E
|  |  |  |
3--7--B--F
*/

export async function solve(
    input: string[],
    part: number,
    test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    NODE_MAP.clear();
    for (const line of input) {
        const [i, list] = line.split('-');
        const id = parseInt(i!, 10);
        const exitIds = list!.split(',').map(Number);
        const node = NODE_MAP.get(id) ?? new GraphNode(id);
        NODE_MAP.set(id, node);
        const exits = exitIds.map(i => NODE_MAP.get(i) ?? new GraphNode(i));
        for (const exit of exits) {
            node.addExit(exit, 1);
            exit.addExit(node, 1);
            NODE_MAP.set(exit.value, exit);
        }
    }
    type Coord = [number, number];
    let alignmentCoords: [Coord, Coord, Coord] = [
        [47, 30], [29, 59], [56, 35],
    ];
    let targetId = 2026;
    if (test) {
        alignmentCoords = [
            [11, 20], [10, 22], [12, 20]
        ];
        targetId = 7;
    }

    const exitCountMap = new Map<number, Set<Node>>();
    for (const node of NODE_MAP.values()) {
        const count = node.numExits;
        const set = exitCountMap.get(count) ?? new Set<Node>;
        set.add(node);
        exitCountMap.set(count, set);
    }
    const corners = exitCountMap.get(2)!;
    const edges = exitCountMap.get(3)!;
    // const middles = exitCountMap.get(4)!;

    const corner1 = [...corners][0]!;
    const exits1 = [...corner1.exits].map(e => e.node);
    const edge1: Node[] = cornerToCorner(corners, edges, corner1, exits1[0]!);
    const corner2 = edge1.at(-1)!;
    const exit2 = [...corner2.exits].map(e => e.node).filter(e => e !== edge1.at(-2)!)[0]!;
    const edge2: Node[] = cornerToCorner(corners, edges, corner2, exit2);
    const corner3 = edge2.at(-1)!;
    const exit3 = [...corner3.exits].map(e => e.node).filter(e => e !== edge2.at(-2)!)[0]!;
    const edge3: Node[] = cornerToCorner(corners, edges, corner3, exit3);
    const corner4 = edge3.at(-1)!;
    const exit4 = [...corner4.exits].map(e => e.node).filter(e => e !== edge3.at(-2)!)[0]!;
    const edge4: Node[] = cornerToCorner(corners, edges, corner4, exit4);

    if (corner1 !== edge4.at(-1)) {
        throw new Error('not a rectangle');
    }
    // logger.log(`len: ${edge1.length};`, edge1.map(e => e.value).join('->'))
    // logger.log(`len: ${edge2.length};`, edge2.map(e => e.value).join('->'))
    // logger.log(`len: ${edge3.length};`, edge3.map(e => e.value).join('->'))
    // logger.log(`len: ${edge4.length};`, edge4.map(e => e.value).join('->'))

    const middle1 = edge1[(edge1.length -1)/2]!;
    const middle2 = edge2[(edge2.length -1)/2]!;
    const middle3 = edge3[(edge3.length -1)/2]!;
    const middle4 = edge4[(edge4.length -1)/2]!;
    // logger.log(`going from ${middle1.value} to ${middle3.value}`);
    const graph = new Graph(NODE_MAP.values());
    const pathInfo1 = graph.dijkstra(middle1, middle3);
    // logger.log('path1', pathInfo1.distances.get(middle3));
    const pathInfo2 = graph.dijkstra(middle2, middle4);
    // logger.log('path2', pathInfo2.distances.get(middle4));
    let node = middle3;
    const path: Node[] = [];
    while (node !== middle1) {
        path.push(node);
        node = pathInfo1.previous.get(node)![0]!;
    }
    path.push(node);
    node = path[(path.length - 1)/2]!;
    // logger.log(`len: ${path.length};`, path.map(p => p.value).join('<-'));
    // logger.log('center is', node.value);
    path.length = 0;
    node = middle4;
    while (node !== middle2) {
        path.push(node);
        node = pathInfo2.previous.get(node)![0]!;
    }
    path.push(node);
    node = path[(path.length - 1)/2]!;
    // logger.log(`len: ${path.length};`, path.map(p => p.value).join('<-'));
    // logger.log('center is', node.value);

    if (part === 1) return node.value;

    const node1 = NODE_MAP.get(1);
    const node2 = NODE_MAP.get(2);
    const node3 = NODE_MAP.get(3);
    const targetNode = NODE_MAP.get(targetId);
    if (!node1 || !node2 || !node3 || !targetNode) throw new Error('missing node 1, 2, 3, or target');

    const node1Info = graph.dijkstra(node1);
    const node2Info = graph.dijkstra(node2);
    const node3Info = graph.dijkstra(node3);
    const targetInfo = graph.dijkstra(targetNode);

    // get distance from node1 to corner1, then move down edge1 until the distance gets bigger, that's the column it's in
    // now move down the edge2 until the distance get bigger, that's the row
    // do the same for node2 and node3, and target node
    // get the offsets of node1, node2, and node3 from the alignmentCoords
    // if the offsets match, then targetNode plus the offsets is the answer
    // transform coords up to eight times, rotating 4 times, then flipping and rotating 4 more times
    // if transformed coord offsets match, return transformed targetNode plus offsets
    let width = edge1.length;
    let height = edge4.length;

    let n1Coords = getCoords(node1Info.distances, edge1, edge2);
    let n2Coords = getCoords(node2Info.distances, edge1, edge2);
    let n3Coords = getCoords(node3Info.distances, edge1, edge2);
    let targetCoords = getCoords(targetInfo.distances, edge1, edge2);
    logger.log(`alignments: (${alignmentCoords[0]}), (${alignmentCoords[1]}), (${alignmentCoords[2]})`);
    logger.log(`width: ${width}; height: ${height}`);
    for (let i = 0; i < 4; i++) {
        const ox = alignmentCoords[0][0] - n1Coords[0];
        const oy = alignmentCoords[0][1] - n1Coords[1];
        logger.log(`(${n1Coords}), (${n2Coords}), (${n3Coords}), (${targetCoords})`);
        logger.log(`offsets: ${ox}, ${oy}`);
        if (
            (n2Coords[0] + ox) === alignmentCoords[1][0] &&
            (n2Coords[1] + oy) === alignmentCoords[1][1] &&
            (n3Coords[0] + ox) === alignmentCoords[2][0] &&
            (n3Coords[1] + oy) === alignmentCoords[2][1]
        ) {
            return `${targetCoords[0] + ox},${targetCoords[1] + oy}`;
        }
        n1Coords = rotateCoords(n1Coords, width);
        n2Coords = rotateCoords(n2Coords, width);
        n3Coords = rotateCoords(n3Coords, width);
        targetCoords = rotateCoords(targetCoords, width);
        [width, height] = [height, width];
    }
    n1Coords = flipCoords(n1Coords, width);
    n2Coords = flipCoords(n2Coords, width);
    n3Coords = flipCoords(n3Coords, width);
    targetCoords = flipCoords(targetCoords, width);
    logger.log('flip');
    for (let i = 0; i < 4; i++) {
        const ox = alignmentCoords[0][0] - n1Coords[0];
        const oy = alignmentCoords[0][1] - n1Coords[1];
        logger.log(`(${n1Coords}), (${n2Coords}), (${n3Coords}), (${targetCoords})`);
        logger.log(`offsets: ${ox}, ${oy}`);
        if (
            (n2Coords[0] + ox) === alignmentCoords[1][0] &&
            (n2Coords[1] + oy) === alignmentCoords[1][1] &&
            (n3Coords[0] + ox) === alignmentCoords[2][0] &&
            (n3Coords[1] + oy) === alignmentCoords[2][1]
        ) {
            return `${targetCoords[0] + ox},${targetCoords[1] + oy}`;
        }
        n1Coords = rotateCoords(n1Coords, width);
        n2Coords = rotateCoords(n2Coords, width);
        n3Coords = rotateCoords(n3Coords, width);
        targetCoords = rotateCoords(targetCoords, width);
        [width, height] = [height, width];
    }

    return 0;
}

const options: Options = argsToOptions(process.argv.splice(2));

run(__filename, solve, options, {
    reason: 'multiple example',
    part1length: 1,
    inputs: {
        selector: 'code',
        indexes: [0,0]
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [15,33],
    }
});
