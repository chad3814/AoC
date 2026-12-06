import { createHash } from "node:crypto";

type AdditionalInfo = {
    [key: string]: string;
};

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    let i = 1;
    let done = false;
    while (!done) {
        const hasher = createHash('MD5');
        hasher.update(input[0]);
        hasher.update(i.toString(10));
        const hash = hasher.digest().toString('hex');
        if (
            part === 1 &&
            hash[0] === '0' &&
            hash[1] === '0' &&
            hash[2] === '0' &&
            hash[3] === '0' &&
            hash[4] === '0'
        ) {
            return i;
        }
        if (
            part === 2 &&
            hash[0] === '0' &&
            hash[1] === '0' &&
            hash[2] === '0' &&
            hash[3] === '0' &&
            hash[4] === '0' &&
            hash[5] === '0'
        ) {
            return i;
        }
        i++;
    }
    throw new Error('should not reach');
}
