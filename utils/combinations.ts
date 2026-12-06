/**
 * A tuple of exactly `N` elements of type `T`, e.g. `Tuple<string, 2>` is
 * `[string, string]`. If `N` is not a literal (plain `number`), this falls
 * back to `T[]`.
 */
export type Tuple<T, N extends number, Acc extends T[] = []> =
    number extends N ? T[] :
    Acc['length'] extends N ? Acc :
    Tuple<T, N, [T, ...Acc]>;

export function* combos<T>(arr: T[]): Generator<T[]> {
    for (let i = 0; i < arr.length; i++) {
        const item = arr[i]!;
        yield [item];
        const others = arr.slice();
        others.splice(i, 1);
        for (const combo of combos(others)) {
            yield [item, ...combo];
        }
    }
}

export function* pick<T, N extends number>(arr: T[], num: N): Generator<Tuple<T, N>> {
    if (num === 0) {
        yield [] as Tuple<T, N>;
        return;
    }
    if (num < 0 || !Number.isInteger(num) || num > arr.length) {
        throw new Error(`Invalid pick count: ${num}`);
    }
    if (num === arr.length) {
        yield [...arr]  as Tuple<T, N>;
        return;
    }
    for (let i = 0; i < arr.length - num + 1; i++) {
        if (num === 1) {
            yield [arr[i]] as Tuple<T, N>;
            continue;
        }
        for (const a of pick(arr.slice(i + 1), num - 1)) {
            yield [arr[i], ...a] as Tuple<T, N>;
        }
    }
}
