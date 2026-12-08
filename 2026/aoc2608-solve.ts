import { AdditionalInfo } from 'aoc-copilot';


function letterAt(seed: string, position: number): string {
    /*
     * when position p is greater than the length of seed L, it will take N loops:
     * L + (N-1)N/2 < p ≤ L + N(N+1)/2
     * setup quadratic:
     * p = L + N(N+1)/2
     * p - L = (N² + N)/2
     * 2(p - L) = N² + N
     * N² + N - 2(p - L) = 0
     * -1 ± √(1 + 8(p - L))
     * ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯
     *        2
     *
     * We only care about the positive values, so
     * N = Math.ceil((Math.sqrt(8 * (p - L) + 1) - 1) / 2)
     *
     * That means after N loops the the string will be at least p long, so (N - 1)
     * loops is everything before the last block. We want to know what letter is at
     * position p from the end of that string, because that will be what is at p
     * in block N. k = p - (L + (N - 1) * N / 2); k is p's place within block N
     * so the letter at 2N - k is the letter we want.
     *
     * if 2N - k > L, then run the above loop again, each time p gets smaller
    */
    const L = seed.length;
    while (position > L) {
        let n = Math.ceil(Math.sqrt(8 * (position - L) + 1) / 2);
        // these two while loops just make sure it's the right block
        while (L + n * (n + 1) / 2 < position) n++
        while (n > 1 && L + (n - 1) * n / 2 >= position) n--;
        const k = position - (L + (n - 1) * n / 2);
        position = 2 * n - k;
    }
    return seed[position - 1]!;
}

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    const [_s, seed] = input[0]!.split(': ') as [string, string];
    const [_t, startStr] = input[1]!.split(': ');
    const [_l, lengthStr] = input[2]!.split(': ');
    const start = (part === 1 ? 0 : 100_000_000_000_000) + parseInt(startStr!, 10);
    const length = parseInt(lengthStr!, 10);
    let password = '';

    for (let i = 0; i < length; i++) {
        password += letterAt(seed, start + i);
    }

    return password;
}
