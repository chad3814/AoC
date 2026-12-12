export class DefaultMap<K, V> extends Map<K, V> {
    constructor(public readonly defaultValue: V, entries?: Iterable<[K, V]>) {
        super(entries);
    }
    override get(key: K) {
        return this.has(key) ? super.get(key)! : this.defaultValue;
    }
    override toString() {
        const str: string[] = [];
        for (const [k, v] of this.entries()) {
            str.push(`  ${k} => ${v}`);
        }
        return str.join('\n');
    }
}

export class NumericDefaultMap<K> extends DefaultMap<K, number> {
    constructor(public override readonly defaultValue: number = 0, entries?: Iterable<[K, number]>) {
        super(defaultValue, entries);
    }

    increment(key: K, val = 1) {
        this.set(key, this.get(key) + val);
    }

    decrement(key: K, val = 1) {
        this.set(key, this.get(key) - val);
    }
}
