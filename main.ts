import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, basename } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const entries = readdirSync(inputDir).filter((name) => name.endsWith(".in")).sort();
if (entries.length === 0) {
  throw new Error(`no .in file found in ${inputDir}`);
}

const inputName = entries[0];
const id = basename(inputName, ".in");
const text = readFileSync(join(inputDir, inputName), "latin1");

// latin1 round-trip keeps every non-matched byte exactly as-is;
// replacement order matters: keys first, then emails, then cards.
const redacted = text
  .replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, "[KEY]")
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[EMAIL]")
  .replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, "[CARD]");

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, `${id}.out`), redacted, "latin1");
