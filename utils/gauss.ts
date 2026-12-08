export type Equation = {
    coeffs: Map<string, number>;
    constant: number;
};
const EPSILON = 1e-9;

export function solveLinear(equations: Equation[]): Map<string, number> {
    const names = [...new Set(equations.flatMap(e => [...e.coeffs.keys()]))];
    const col = new Map(names.map((n, i) => [n, i]));
    const width = names.length;
    const rows = equations.map(e => {
        const row = Array.from({ length: width + 1 }, () => 0);
        for (const [name, c] of e.coeffs)
            row[col.get(name)!]! += c;
        row[width] = e.constant;
        return row;
    });

    const pivotRowOf = new Map<number, number>();
    let r = 0;
    for (let c = 0; c < width && r < rows.length; c++) {
        let best = r;
        for (let i = r + 1; i < rows.length; i++) {
            if (Math.abs(rows[i]![c]!) > Math.abs(rows[best]![c]!)) best = i;
        }
        if (Math.abs(rows[best]![c]!) < EPSILON) continue;
        [rows[r], rows[best]] = [rows[best]!, rows[r]!];

        const pivot = rows[r]!;
        const p = pivot[c]!;
        for (let k = c; k <= width; k++) pivot[k]! /= p;
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i]!;
            const f = row[c]!;
            if (i === r || Math.abs(f) < EPSILON) continue;
            for (let k = c; k <= width; k++) row[k]! -= f * pivot[k]!;
        }
        pivotRowOf.set(c, r);
        r++;
    }

    const solved = new Map<string, number>();
    for (const [c, rowIndex] of pivotRowOf) {
        const row = rows[rowIndex]!;
        const dependsOnFree = row.some((v, k) => k < width && k !== c && Math.abs(v) > EPSILON);
        if (!dependsOnFree) solved.set(names[c]!, row[width]!);
    }
    return solved;
}
