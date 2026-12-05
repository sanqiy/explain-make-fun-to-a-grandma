// Explain make.fun to a Grandma — make.fun entry (program/v1, Node 22+).
// Writes one warm explanation to /output/entry.txt (or
// $MAKEFUN_OUTPUT_DIR). Gate per the kit's RULES.txt: UTF-8 text,
// 1 to 280 characters, not only whitespace.
//
// The explanation, written fresh for this bounty: a fair / bake-off
// image a grandma knows, covering the three facts the judge wants —
// people and their AI agents build things, they enter bounties, and
// the best are scored in the open and paid — with no jargon left
// standing.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const EXPLANATION =
  "Grandma, imagine a fair where people and their robot helpers build inventions and enter them in contests \u2014 like a bake-off, but for computer programs. Everyone watches the judging, and the best ones win real money. A talent show for clever machines \u2014 the humans keep the prize.";

const GATE = { minChars: 1, maxChars: 280 } as const;
const DEFAULT_OUTPUT = "/output/entry.txt";

// Gate problems for `text`, empty when it passes. Characters are
// counted as code points, matching how the sealed scorer measures
// the file.
function gateProblems(text: string): string[] {
  const problems: string[] = [];
  const chars = [...text];
  if (chars.length < GATE.minChars) problems.push("entry is empty");
  if (chars.length > GATE.maxChars) {
    problems.push(`entry is ${chars.length} characters, over the ${GATE.maxChars} limit`);
  }
  if (text.trim().length === 0) problems.push("entry is only whitespace");
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("entry must be a single line");
  }
  // The judge needs all three facts: building, entering bounties,
  // and open scoring that pays.
  const lower = text.toLowerCase();
  if (!lower.includes("build")) problems.push("entry never says what is built");
  if (!lower.includes("contest")) problems.push("entry never says entries compete");
  if (!lower.includes("judging") && !lower.includes("scored")) {
    problems.push("entry never says entries are judged in the open");
  }
  if (!lower.includes("money") && !lower.includes("prize")) {
    problems.push("entry never says winners are paid");
  }
  return problems;
}

function outputPath(): string {
  const dirOverride = process.env.MAKEFUN_OUTPUT_DIR;
  if (dirOverride) return resolve(join(dirOverride, "entry.txt"));
  const override = process.env.MAKEFUN_OUTPUT;
  if (!override) return DEFAULT_OUTPUT;
  return override.endsWith(".txt") ? resolve(override) : resolve(join(override, "entry.txt"));
}

function main(): void {
  const problems = gateProblems(EXPLANATION);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`gate failed: ${problem}`);
    process.exit(1);
  }
  const path = outputPath();
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, EXPLANATION, "utf8");
  // Read it back and confirm the bytes on disk are the explanation,
  // so a silent encoding or newline change fails here, not at grading.
  // Compare bytes, not just the decoded string, so a UTF-8 encoding
  // difference (e.g. a normalised dash) is caught too.
  const onDisk = readFileSync(path);
  const expected = Buffer.from(EXPLANATION, "utf8");
  if (!onDisk.equals(expected)) {
    console.error("gate failed: written file does not match the entry");
    process.exit(1);
  }
  const roundTripped = gateProblems(onDisk.toString("utf8"));
  if (roundTripped.length > 0) {
    for (const problem of roundTripped) console.error(`gate failed: ${problem}`);
    process.exit(1);
  }
  console.log(`wrote ${path} (${[...EXPLANATION].length} chars)`);
}

main();
