import { argsToOptions, Options, run } from "aoc-copilot";
import { solve } from "./aoc1509-solve";

const options: Options = argsToOptions(process.argv);
run(__filename, solve, options);
