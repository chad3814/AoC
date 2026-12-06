import { memoize } from "../utils/memoize";

type AdditionalInfo = {
    [key: string]: string;
};

function attempt(designs: string[], request: string): boolean {
    for (const design of designs) {
        if (design === request) {
            return true;
        }
        if (request.startsWith(design)) {
            const sub = attempt(designs, request.substring(design.length));
            if (sub) return true;
        }
    }
    return false;
}
function getCount(designs: string[]) {
    let _count: (request: string) => number;
    function count(request: string): number {
        let count = 0;
        for (const design of designs) {
            if (request === '') {
                return 1;
            }
            if (request.startsWith(design)) {
                // console.log(design, 'matches', request, request.substring(design.length));
                count += _count(request.substring(design.length));
            }
        }
        return count;
    }
    _count = memoize<void, [string], number>(1)(count);
    return _count;
}

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const designs = input[0].split(', ');
    const requests = input.slice(2);
    if (part === 1) {
        let count = 0;
        for (const request of requests) {
            if (attempt(designs, request)) count++;
        }
        return count;
    }
    designs.sort(
        (a, b) => {
            if (a.length === b.length) {
                return b.localeCompare(a);
            }
            return b.length - a.length;
        }
    );
    let count = 0;
    const countAll = getCount(designs);
    for (const request of requests) {
        count += countAll(request);
    }
    return count;
}
