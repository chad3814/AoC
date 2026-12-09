import { NotImplemented, logger } from "aoc-copilot";
import { DLX } from "../utils/dlx";
import type { OneOrZero } from "../utils/dlx";
import { hFlipGrid, rotateGrid } from "../utils/grid";

type AdditionalInfo = {
    [key: string]: string;
};

type Shape = string[][];
type Shapes = Shape[];

type Tree = {
    width: number;
    height: number;
    indexCount: number[];
};

function shapeKey(shape: Shape): string {
    return shape.map(r => r.join('')).join('/');
}

function getRotations(shape: Shape, existing = new Set<string>): Shapes {
    const ret: Shapes = [];
    if (!existing.has(shapeKey(shape))) {
        ret.push(shape);
        existing.add(shapeKey(shape));
    }
    let prev = shape;
    for (let i = 0; i < 3; i++) {
        const next = rotateGrid(prev);
        if (!existing.has(shapeKey(next))) {
            ret.push(next);
            existing.add(shapeKey(next));
        }
    }
    return ret;
}

function getAllVersions(shape: Shape): Shapes {
    const existing = new Set<string>();
    const ret: Shapes = getRotations(shape, existing);
    ret.push(...getRotations(hFlipGrid(shape), existing));
    return ret;
}

function copyShape(shape: Shape, space: OneOrZero[], sx: number, sy: number, width: number) {
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y]!.length; x++) {
            space[(sy + y) * width + sx + x] = shape[y]![x] === '#' ? 1 : 0;
        }
    }
}

function getShapeArea(shape: Shape): number {
    let area = 0;
    for (const row of shape) {
        for (const col of row) {
            if (col === '#') area++;
        }
    }
    return area;
}

// function dumpShape(shape: Shapes): void {
//     const maxY = Math.max(...shape.map(s => s.length));
//     const first: string[] = Array.from({ length: maxY }, () => '' );
//     const second: string[] = Array.from({ length: maxY }, () => '');
//     for (let i = 0; i < shape.length; i++) {
//         const s = shape[i]!;
//         for (let y = 0; y < maxY; y++) {
//             if (s.length > y) {
//                 if (i < 4) {
//                     first[y] += s[y]!.join('') + '   ';
//                 } else {
//                     second[y] += s[y]!.join('') + '   ';
//                 }
//             } else {
//                 const l = ' '.repeat(s[0]!.length) + '   ';
//                 if (i < 4) {
//                     first[y] += l;
//                 } else {
//                     second[y] += l;
//                 }
//             }
//         }
//     }
//     console.log(first.join('\n'));
//     console.log('\n---\n');
//     console.log(second.join('\n'));
// }

const RE = /(?<width>\d+)x(?<height>\d+): (?<indexes>(\d+)( \d+)*)/u;

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const shapes: Shapes[] = [];
    let current: Shape | null = null;
    const trees: Tree[] = [];

    for (const line of input) {
        if (line.trim() === '') {
            if (current) {
                const all = getAllVersions(current);
                shapes.push(all);
                current = null;
            }
            continue;
        }
        const matches = line.match(RE);
        if (!matches) {
            if (!current) current = [];
            if (line.match(/^\d+:\s*$/)) continue;
            current.push(line.split(''));
            continue;
        }
        if (!matches.groups?.['width'] || !matches.groups?.['height'] || !matches.groups?.['indexes']) {
            logger.error('parse error on line', line);
            return -1;
        }
        trees.push({
            width: parseInt(matches.groups['width'], 10),
            height: parseInt(matches.groups['height']),
            indexCount: matches.groups['indexes'].split(' ').map(Number),
        });
    }

    // for (let i = 0; i < shapes.length; i++) {
    //     const shape = shapes[i]!;
    //     console.log('shape', i);
    //     dumpShape(shape);
    // }

    // for (const tree of trees) {
    //     console.log(`${tree.width}x${tree.height} => [ ${tree.indexCount.join(', ')} ]`);
    // }

    const shapeAreas: number[] = [];
    for (const shape of shapes) {
        shapeAreas.push(getShapeArea(shape[0]!));
    }

    console.log(`${shapes.length} present shapes and ${trees.length} trees`);
    console.log(`present areas: ${shapeAreas.join(', ')}`);

    let total = 0;
    if (part === 1) {
        for (let iTree = 0; iTree < trees.length; iTree++) {
            const tree = trees[iTree]!;
            console.log(`${iTree.toString(10).padStart(trees.length.toString(10).length, ' ')} Tree ${tree.width}x${tree.height} [ ${tree.indexCount.join(', ')} ]`);
            const shapeIndex = new Map<string, number>();
            const names: string[] = [];
            for (let y = 0; y < tree.height; y++) {
                for (let x = 0; x < tree.width; x++) {
                    names.push(`${x},${y}`);
                }
            }
            let totalArea = 0;
            const multiplicity = new Map<string, number>();
            for (let index = 0; index < shapes.length; index++) {
                const count = tree.indexCount[index]!;
                if (count === 0) continue;
                const shapeName = `${index}`;
                shapeIndex.set(shapeName, names.length);
                names.push(shapeName);
                totalArea += count * getShapeArea(shapes[index]![0]!);
                multiplicity.set(shapeName, count);
            }
            if (totalArea > tree.width * tree.height) {
                console.log(`skipping tree, not enough area: ${totalArea}`);
                continue;
            }

            const dlx = new DLX(names, { secondary: names.slice(0, tree.width * tree.height), multiplicity });
            // const nameMaxLen = Math.max(...names.map(n => n.length));
            // const titles = rotateGrid(names.map(n => n.padEnd(nameMaxLen, ' ').split('')));
            // for (const t of titles) console.log(t.slice(0, tree.width*tree.height).join(' '), '-', t.slice(tree.width*tree.height).join(' '));
            // console.log();

            for (let index = 0; index < shapes.length; index++) {
                const shape = shapes[index]!;
                const count = tree.indexCount[index]!;

                if (count === 0) continue;
                if (!shape) {
                    throw new Error('bad tree index');
                }

                const nameIndex = shapeIndex.get(`${index}`);
                if (!nameIndex) {
                    throw new Error('Name index error');
                }
                for (const shapeVer of shape) {
                    const shapeWidth = shapeVer[0]!.length;
                    const shapeHeight = shapeVer.length;
                    if (shapeWidth > tree.width || shapeHeight > tree.height) continue;

                    for (let y = shapeHeight; y <= tree.height; y++) {
                        for (let x = shapeWidth; x <= tree.width; x++) {
                            const space: OneOrZero[] = Array.from({ length: names.length }, () => 0);
                            copyShape(shapeVer, space, x - shapeWidth, y - shapeHeight, tree.width);
                            space[nameIndex] = 1;
                            dlx.addRow(space);
                            // console.log(space.slice(0, tree.width*tree.height).join(' '), '-', space.slice(tree.width*tree.height).join(' '));
                        }
                    }
                }
            }
            if (dlx.hasSolution()) {
                total++;
                console.log('has solution');
            } else {
                console.log('no solution');
            }
        }
        return total;
    }
    throw new NotImplemented('Not Implemented');
}
