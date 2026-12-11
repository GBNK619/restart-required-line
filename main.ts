import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// One brutally honest restart popup, written as a single line.
// The gate accepts UTF-8 text of 1 to 199 characters, not only white space.
const ENTRY =
  "Restart required to install updates. You have 40 unsaved tabs, one unsaved document, and a meeting in four minutes. We know. We chose this moment anyway. Restart now or in 15 minutes?";

const MIN_CHARS = 1;
const MAX_CHARS = 199;

function validateEntry(text: string): void {
  const chars = [...text].length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(`entry must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be exactly one line");
  }
}

function writeEntry(): string {
  validateEntry(ENTRY);

  const here = dirname(fileURLToPath(import.meta.url));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "output");
  const outPath = join(outDir, "entry.txt");

  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, ENTRY, { encoding: "utf8" });

  // Read back what landed on disk and check it byte for byte.
  const written = readFileSync(outPath, "utf8");
  if (written !== ENTRY) {
    throw new Error("entry.txt does not match the intended line");
  }
  validateEntry(written);
  if ([...written].length !== 183) {
    throw new Error(`entry must be exactly 183 characters, got ${[...written].length}`);
  }
  return outPath;
}

writeEntry();
