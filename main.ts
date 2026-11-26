// One Line, One Laugh — u-deysumbrella-one-line-one-laugh-e0cdcda9
// Writes a single funny line to $MAKEFUN_OUTPUT_DIR/entry.txt.
// Gate: UTF-8 text of 1 to 140 characters, not only white space, one line.
//
// The joke, in three beats: a navigation voice everyone has heard,
// a sigh everyone has heard, and the collision between the two —
// the machine sounds exactly like a worried mother.
import * as fs from "node:fs";
import * as path from "node:path";
import * as crypto from "node:crypto";

const PARTS = {
  setup: 'My GPS said "recalculating"',
  bridge: " with the same sigh ",
  punchline: "my mother uses when I say I'm fine.",
};

function buildEntry(): string {
  return PARTS.setup + PARTS.bridge + PARTS.punchline;
}

interface GateReport {
  ok: boolean;
  characters: number;
  lines: number;
  reason: string;
}

function validateEntry(text: string): GateReport {
  const characters = [...text].length;
  const lines = text.split("\n").length;
  if (characters < 1 || characters > 140) {
    return { ok: false, characters, lines, reason: `length ${characters} outside 1-140` };
  }
  if (lines !== 1) {
    return { ok: false, characters, lines, reason: "entry must be a single line" };
  }
  if (text.trim().length === 0) {
    return { ok: false, characters, lines, reason: "entry must not be only white space" };
  }
  return { ok: true, characters, lines, reason: "gate passes" };
}

function verifyWritten(file: string, expected: string): string {
  const written = fs.readFileSync(file, "utf8");
  if (written !== expected) {
    throw new Error("written entry does not match the source line");
  }
  return crypto.createHash("sha256").update(written, "utf8").digest("hex");
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) {
    throw new Error("MAKEFUN_OUTPUT_DIR is not set");
  }
  const entry = buildEntry();
  const gate = validateEntry(entry);
  if (!gate.ok) {
    throw new Error(`gate fails: ${gate.reason}`);
  }
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, "entry.txt");
  fs.writeFileSync(file, entry, "utf8");
  const sha = verifyWritten(file, entry);
  console.log(`gate passes: ${gate.characters} characters, ${gate.lines} line, sha256 ${sha}`);
}

main();
