import { run, argsToOptions } from "aoc-copilot";
import { solve } from "./aoc2509-solve";

const options = argsToOptions(process.argv.slice(2));

run(__filename, solve, options);
