import { argsToOptions, run } from "aoc-copilot";
import { solve } from "./aoc1515-solve";

const options = argsToOptions(process.argv);

run(__filename, solve, options);
