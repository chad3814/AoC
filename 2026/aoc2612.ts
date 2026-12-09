import { argsToOptions, Options, run } from "aoc-copilot";
import { solve } from "./aoc2612-solve";

const options: Options = argsToOptions(process.argv);

run(__filename, solve, options);
