type Params =readonly unknown[];

export interface Memoable {
    toMemo(): string;
}
type Keyable = object | string | number | boolean | bigint | symbol | null | undefined;

const isMemoable = (value: object): value is Memoable =>
    'toMemo' in value && typeof value.toMemo === 'function';

type Entries = { entries(): Iterable<readonly [Keyable, Keyable]> };
const hasEntries = (value: object): value is Entries =>
    'entries' in value && typeof value.entries === 'function';

function key<T>(x: T): string {
    const s = String(x);
    if (typeof x !== 'object' || x === null) return s;
    if (Array.isArray(x)) return '[' + x.map(key).join(',') + ']';
    if (isMemoable(x)) return x.toMemo();
    if (!s.startsWith('[object ')) return s;
    const entries = hasEntries(x) ? x.entries() : Object.entries(x);
    return '{' + [...entries].map(key).join(';') + '}';
}

type MemoFunc<T extends Params, R> = ((...args: T) => R);

export function memoize<This, T extends Params, R>(
    numArg = Number.POSITIVE_INFINITY
): (func: MemoFunc<T, R>) => (this: This, ...args: T) => R {
    return (func: MemoFunc<T, R>) => {
        // methods get one cache per instance (dropped when the instance is
        // garbage collected); plain functions share a single cache
        const shared = new Map<string, R>();
        const perObject = new WeakMap<object, Map<string, R>>();
        return function(this: This, ...args: T) {
            let map = shared;
            if (typeof this === 'object' && this !== null) {
                map = perObject.get(this) ?? new Map<string, R>();
                perObject.set(this, map);
            }
            const k = key(args.slice(0, numArg));
            if (map.has(k)) {
                return map.get(k) as R;
            }
            const ret = func.call(this, ...args);
            map.set(k, ret);
            return ret;
        }
    }
}

export class MemoSet<T extends Memoable> extends Set<T> implements Memoable {
    toMemo(): string {
        return `ms${[...super.values()].map(v => v.toMemo()).sort().join(',')}`;
    }
}

export class MemoMap<T, U> extends Map<T, U> implements Memoable {
    toMemo(): string {
        const map = new Map<string,string>();
        for (const [k, v] of super.entries()) {
            let key: string;
            let value: string;
            if ((k as {toMemo?: () => string}).toMemo) {
                key = (k as {toMemo: () => string}).toMemo();
            } else {
                key = String(k);
            }
            if ((v as {toMemo?: () => string}).toMemo) {
                value = (v as {toMemo: () => string}).toMemo();
            } else {
                value = String(v);
            }
            map.set(key, value);
        }
        return `mm${[...map.entries()].map(([k, v]) => `${k}-${v}`).sort().join(',')}`;
    }
}
