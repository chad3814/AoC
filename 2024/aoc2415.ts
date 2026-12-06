import { run } from "aoc-copilot";
import { solve } from "./aoc2415-solve";

const additionInput =
`#######
#.....#
#.....#
#.@O..#
#..#O.#
#...O.#
#..O..#
#.....#
#######

>><vvv>v>^^^`;

run(__filename, solve, undefined, {
    reason: 'hkjds',
    part1length: 2,
    inputs: {
        selector: 'code',
        indexes: [8,0,0],
    },
    answers: {
        selector: 'code',
        indexesOrLiterals: [16,15,35]
    }
},[
    {
        part: 2,
        inputs: additionInput.split('\n'),
        answer: '1430',
    },
    {
        part: 2,
        inputs: `######
#....#
#..#.#
#....#
#.O..#
#.OO@#
#.O..#
#....#
######

<vv<<^^^`.split('\n'),
        answer: '1216'
    }
]);
