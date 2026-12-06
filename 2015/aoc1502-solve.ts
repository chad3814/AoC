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
    let bowTotal = 0;
    for await (const line of input) {
        const [width, length, height] = line.split('x').map(s => parseInt(s, 10));
        const sides = [
            width * length,
            width * height,
            length * height,
        ];
        const perimeters = [
            2 * width + 2 * length,
            2 * width + 2 * height,
            2 * length + 2 * height
        ];
        const bow = width * length * height;
        total += 2 * sides[0] + 2 * sides[1] + 2 * sides[2];

        total += Math.min(...sides);
        bowTotal += Math.min(...perimeters) + bow;
    }
    if (part === 1) {
        return total;
    }
    return bowTotal;
}
