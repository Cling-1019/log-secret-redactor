// Log secret redactor: scrub API keys, emails and card numbers from
// the single input file, in that exact order, leaving every other
// byte untouched.
//
// Byte-identity trick: decode as latin1, which maps bytes 0-255 to
// code points 0-255 one-to-one. Regex replacement then cannot
// mangle multibyte UTF-8, CRLF, or stray invalid bytes elsewhere in
// the log, and re-encoding as latin1 restores the original bytes
// exactly outside the three substitutions.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Only *.in files count as the job; anything else in the drop
// directory (READMEs, .DS_Store, partial uploads) is ignored.
const names = readdirSync(inDir).filter((f) => f.endsWith(".in")).sort();
if (names.length > 0) {
  const name = names[0];
  const text = readFileSync(join(inDir, name)).toString("latin1");

  const redacted = text
    .replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, "[KEY]")
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[EMAIL]")
    .replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, "[CARD]");

  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, name.slice(0, -3) + ".out"),
                Buffer.from(redacted, "latin1"));
}
