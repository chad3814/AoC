type ListNode = {
    up: ListNode;
    down: ListNode;
    left: ListNode;
    right: ListNode;
    header: HeaderNode;
};
// A column header is also the sentinel of its column's up/down list. It is
// never unlinked vertically, so walking a column always starts and ends here.
interface HeaderNode extends ListNode {
    name: string;
    count: number;
    // primary columns must be covered exactly `need` more times; secondary
    // columns at most once
    primary: boolean;
    need: number;
}

export type OneOrZero = 1 | 0;

export type DLXOptions = {
    // Names of columns that may be covered at most once instead of exactly
    // once, e.g. grid cells when pieces don't have to fill the whole grid.
    secondary?: Iterable<string>;
    // How many times each named primary column must be covered (default 1),
    // e.g. one column per shape when the same shape is needed several times.
    // Each set of rows is found once, not once per order of the copies.
    multiplicity?: Map<string, number> | Record<string, number>;
};

export class DLX {
    constructor(columnNames: string[], options: DLXOptions = {}) {
        const secondary = new Set(options.secondary);
        for (const name of secondary) {
            if (!columnNames.includes(name)) {
                throw new Error(`Unknown secondary column ${name}`);
            }
        }
        const multiplicity = new Map(options.multiplicity instanceof Map
            ? options.multiplicity
            : Object.entries(options.multiplicity ?? {}));
        for (const [name, need] of multiplicity) {
            if (!columnNames.includes(name)) {
                throw new Error(`Unknown multiplicity column ${name}`);
            }
            if (secondary.has(name)) {
                throw new Error(`Secondary column ${name} can't have a multiplicity`);
            }
            if (!Number.isInteger(need) || need < 1) {
                throw new Error(`Multiplicity for ${name} must be a positive integer, not ${need}`);
            }
        }
        this.columns = columnNames.map(name => {
            const h = {
                name,
                count: 0,
                primary: !secondary.has(name),
                need: multiplicity.get(name) ?? 1,
            } as HeaderNode;
            h.up = h; h.down = h; h.left = h; h.right = h; h.header = h;
            return h;
        });
    }

    addRow(columns: OneOrZero[]): void {
        if (columns.length !== this.columns.length) {
            throw new Error('Invalid number of columns in row');
        }

        const newNodes: ListNode[] = [];
        for (let i = 0; i < columns.length; i++) {
            if (columns[i] === 0) continue;
            const column = this.columns[i]!;
            // left/right are placeholders until the row is linked up below
            const node: ListNode = { header: column, down: column, up: column.up, left: column, right: column };
            column.up.down = node;
            column.up = node;
            column.count++;
            newNodes.push(node);
        }
        for (let i = 0; i < newNodes.length; i++) {
            newNodes[i]!.left = newNodes[(i + newNodes.length - 1) % newNodes.length]!;
            newNodes[i]!.right = newNodes[(i + 1) % newNodes.length]!;
        }
    }

    // Removes every row that uses `col` from the other columns those rows use.
    private cover(col: HeaderNode): void {
        for (let row = col.down; row !== col; row = row.down) {
            for (let cell = row.right; cell !== row; cell = cell.right) {
                cell.up.down = cell.down;
                cell.down.up = cell.up;
                cell.header.count--;
            }
        }
    }

    // Exact reverse of cover(): bottom row first, cells right to left.
    private uncover(col: HeaderNode): void {
        for (let row = col.up; row !== col; row = row.up) {
            for (let cell = row.left; cell !== row; cell = cell.left) {
                cell.up.down = cell;
                cell.down.up = cell;
                cell.header.count++;
            }
        }
    }

    // Removes every cell of `row` from its column.
    private hideRow(row: ListNode): void {
        let cell = row;
        do {
            cell.up.down = cell.down;
            cell.down.up = cell.up;
            cell.header.count--;
            cell = cell.right;
        } while (cell !== row);
    }

    // Exact reverse of hideRow().
    private unhideRow(row: ListNode): void {
        let cell = row.left;
        do {
            cell.up.down = cell;
            cell.down.up = cell;
            cell.header.count++;
            cell = cell.left;
        } while (cell !== row.left);
    }

    // Puts `row` in the solution: takes it out of the matrix, and counts it
    // against each of its columns. A column that needs no more rows is
    // covered, which removes every other row that uses it. Returns the
    // covered columns, for undoRow().
    private chooseRow(row: ListNode): HeaderNode[] {
        this.hideRow(row);
        const covered: HeaderNode[] = [];
        let cell = row;
        do {
            const col = cell.header;
            if (col.primary) col.need--;
            if (!col.primary || col.need === 0) {
                this.cover(col);
                covered.push(col);
            }
            cell = cell.right;
        } while (cell !== row);
        return covered;
    }

    // Exact reverse of chooseRow().
    private undoRow(row: ListNode, covered: HeaderNode[]): void {
        let cell = row.left;
        do {
            const col = cell.header;
            if (covered.at(-1) === col) {
                covered.pop();
                this.uncover(col);
            }
            if (col.primary) col.need++;
            cell = cell.left;
        } while (cell !== row.left);
        this.unhideRow(row);
    }

    // Counts every solution.
    solveCount(): number {
        return this.search(this.primaryColumns(), Infinity);
    }

    // Stops at the first solution, so it is much faster than solveCount() > 0
    // when there are many solutions.
    hasSolution(): boolean {
        return this.search(this.primaryColumns(), 1) > 0;
    }

    private primaryColumns(): HeaderNode[] {
        return this.columns.filter(c => c.primary);
    }

    // `columns` holds the primary columns that still need rows. Secondary
    // columns are never chosen to branch on; they are covered only when a
    // chosen row uses them, which removes every other row that uses them.
    // A row that uses only secondary columns is therefore never chosen.
    // Stops once `limit` solutions are found, always restoring the matrix.
    private search(columns: HeaderNode[], limit: number): number {
        if (columns.length === 0) return 1;
        // branch on the column with the fewest spare rows
        let header = columns[0]!;
        for (const c of columns) if (c.count - c.need < header.count - header.need) header = c;
        if (header.count < header.need) return 0;

        const recurse = (remaining: number) => this.search(columns.filter(c => c.need > 0), remaining);

        if (header.need === 1) {
            // exactly one of the column's rows is in the solution: try each
            let count = 0;
            for (let row = header.down; row !== header && count < limit; row = row.down) {
                const covered = this.chooseRow(row);
                count += recurse(limit - count);
                this.undoRow(row, covered);
            }
            return count;
        }

        // The column needs several rows. Trying each row in turn would find
        // the same set of rows once per order, so instead decide on the first
        // row only: either it is in the solution, or it is removed for good.
        const row = header.down;
        const covered = this.chooseRow(row);
        let count = recurse(limit);
        this.undoRow(row, covered);
        if (count < limit) {
            this.hideRow(row);
            count += recurse(limit - count);
            this.unhideRow(row);
        }
        return count;
    }

    private columns: HeaderNode[];
}
