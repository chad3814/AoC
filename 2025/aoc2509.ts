import { NotImplemented, run, logger, argsToOptions } from "aoc-copilot";
import { pick } from "../utils/combinations";
// import { Point } from "../utils/point";

type AdditionalInfo = {
    [key: string]: string;
};

type Point = [number, number];
type TwoPoints = [Point, Point];
type SegmentMap = Map<number, TwoPoints[]>;
type Interval = {
    min: number;
    max: number;
};
type Band = Interval & {
    intervals: Interval[];
};

function area(p1: Point, p2: Point) {
    return (1 + Math.abs(p1[0] - p2[0])) * (1 + Math.abs(p1[1] - p2[1]));
}

function allowedAtY(y: number, horizontals: SegmentMap, verticals: SegmentMap): Interval[] {
    const crossings: number[] = [];
    for (const [x, segments] of verticals) {
        for (const [p1, p2] of segments) {
            const low = Math.min(p1[1], p2[1]);
            const high = Math.max(p1[1], p2[1]);
            if (low <= y && y < high) {
                crossings.push(x);
            }
        }
    }

    crossings.sort((a, b) => a - b);

    if (1 === crossings.length % 2) {
        throw new Error('odd number of crossings');
    }

    const intervals: Interval[] = [];
    for (let i = 0; i < crossings.length; i += 2) {
        intervals.push({
            min: crossings[i],
            max: crossings[i + 1]
        });
    }

    for (const [p1, p2] of horizontals.get(y) ?? []) {
        intervals.push({
            min: Math.min(p1[0], p2[0]),
            max: Math.max(p1[0], p2[0]),
        });
    }

    intervals.sort((a, b) => a.min - b.min);

    const merged: Interval[] = [];
    for (const interval of intervals) {
        const prev = merged[merged.length - 1];

        if (prev && interval.min <= prev.max + 1) {
            prev.max = Math.max(prev.max, interval.max);
        } else {
            merged.push({...interval});
        }
    }

    return merged;
}

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const points: Point[] = [];
    for (const line of input) {
        if (line.trim() === '') continue;
        const [x,y] = line.split(',').map(Number);
        points.push([x, y] as Point);
    }
    const rectangles: TwoPoints[] = [];
    for (const [p1, p2] of pick(points, 2)) {
        rectangles.push([p1, p2]);
    }
    rectangles.sort(
        (a, b) => area(b[0], b[1]) - area(a[0], a[1])
    );
    if (part === 1) {
        return area(...rectangles[0]);
    }

    let isHorizontal = false;
    if (points[0][1] === points[1][1]) {
        isHorizontal = true;
    }
    const horizontals = new Map<number, TwoPoints[]>();
    const verticals = new Map<number, TwoPoints[]>();
    for (let i = 0; i < points.length; i++) {
        const line: TwoPoints = [points[i], points[(i + 1) % points.length]];
        if (isHorizontal) {
            const linesAt = horizontals.get(points[i][1]) ?? [];
            linesAt.push(line);
            horizontals.set(points[i][1], linesAt);
        } else {
            const linesAt = verticals.get(points[i][0]) ?? [];
            linesAt.push(line);
            verticals.set(points[i][0], linesAt);
        }
        isHorizontal = !isHorizontal;
    }

    const bands: Band[] = [];
    const ys = [...horizontals.keys()].sort((a, b) => a - b);

    for (let i = 0; i < ys.length; i++) {
        const y = ys[i];
        bands.push({
            min: y,
            max: y,
            intervals: allowedAtY(y, horizontals, verticals),
        });

        const next = ys[i + 1];

        if (next != null && next > y + 1) {
            bands.push({
                min: y + 1,
                max: next - 1,
                intervals: allowedAtY(y + 1, horizontals, verticals),
            });
        }
    }

    for (const [p1, p2] of rectangles) {
        const xMin = Math.min(p1[0], p2[0]);
        const xMax = Math.max(p1[0], p2[0]);
        const yMin = Math.min(p1[1], p2[1]);
        const yMax = Math.max(p1[1], p2[1]);

        const fits = bands.every(band => {
            if (band.max < yMin || band.min > yMax) {
                return true;
            }

            return band.intervals.some(interval =>
                interval.min <= xMin && xMax <= interval.max
            );
        });

        if (fits) return area(p1, p2);
    }

    throw new Error('No valid rectangle');
}

const options = argsToOptions(process.argv.slice(2));

run(__filename, solve, options);
