type AdditionalInfo = {
    [key: string]: string;
};

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    let total = 0;
    if (part === 2) {
        input = [input.join('')];
    }
    for (const barcode of input) {
        if (barcode.match(/^\?+$/)) {
            console.log(`barcode ${barcode} is all ? - +1`);
            total++;
            continue;
        }
        for (let L = 1; L <= barcode.length; L++) {
            const slot: Array<string|null> = Array.from({ length: L }, () => null);
            let good = true;
            for (let i = 0; i < barcode.length; i++) {
                const c = barcode[i]!;
                if (c === '?') continue;
                const r = i % L;
                if (slot[r] === null) {
                    slot[r] = c;
                } else if (slot[r] !== c) {
                    good = false;
                    break;
                }
            }
            if (good) {
                console.log(`barcode ${barcode} wins at length ${L}`)
                total += L;
                break;
            }
        }
    }
    return total;
}
