import { randomUUID } from "node:crypto"

export interface Id {
    get id(): string;
}

export class IdClass implements Id {
    constructor() {
        this.__id = randomUUID();
    }
    public get id() { return this.__id; }
    private __id: string;
}

export class IdSet<T> extends Set<T> implements Id {
    constructor(iter?: Iterable<T>) {
        super(iter);
        this.__id = randomUUID();
    }
    public get id() { return this.__id; }
    private __id: string;
}

export class IdMap<K, V> extends Map<K, V> implements Id {
    constructor(iter?: Iterable<[K, V]>) {
        super(iter);
        this.__id = randomUUID();
    }
    public get id() { return this.__id; }
    private __id: string;
}
