type AdditionalInfo = {
    [key: string]: string;
};

function unescapeStr(str: string): string {
    let s = '';
    if (str[0] !== '"' || str.at(-1) !== '"') {
        throw new Error('invalid string');
    }
    for (let i = 1; i < str.length - 1; i++) {
        if (str[i] !== '\\') {
            s += str[i];
            continue;
        }
        i++;
        if (str[i] === '\\' || str[i] === '"') {
            s += str[i];
            continue;
        }
        if (str[i] !== 'x') {
            throw new Error('invalid escape: ' + str + '@' + i + ' ' + str[i-1] + str[i] + '; ' + s);
        }
        i++;
        const x = parseInt(str.substring(i, i + 2), 16);
        i++;
        s += String.fromCharCode(x);
    }

    return s;
}

function escapeStr(str: string): string {
    let s = '';
    for (const c of str) {
        if (c === '\\' || c === '"') {
            s += '\\';
        }
        s += c;
    }
    return `"${s}"`;
}

export async function solve(
    input: string[],
    part: number,
    _test: boolean,
    _additionalInfo?: AdditionalInfo,
): Promise<string | number> {
    let code = 0;
    let memory = 0;
    let encoded = 0;
    for (const line of input) {
        code += line.length;
        memory += unescapeStr(line).length;
        console.log(line, escapeStr(line));
        encoded += escapeStr(line).length;
    }
    if (part === 1) {
        return code - memory;
    }
    return encoded - code;
}
