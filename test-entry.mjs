// Checks for the meeting-excuse entry: gate (UTF-8, 1-140 chars, not only
// whitespace), single line, byte-identical determinism across two runs, and
// stdlib-only imports in main.ts. Node 22, no dependencies.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = dirname(fileURLToPath(import.meta.url));
const mainTs = join(repoDir, "main.ts");

let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
};

// 1. main.ts imports only the Node standard library.
const src = readFileSync(mainTs, "utf8");
const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
check(
  "stdlib-only imports",
  imports.length > 0 && imports.every((i) => i.startsWith("node:")),
  imports.join(", "),
);

// 2. Two runs are byte-identical.
const run = () => {
  const dir = mkdtempSync(join(tmpdir(), "excuse-out-"));
  execFileSync(process.execPath, [mainTs], {
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir },
    stdio: "pipe",
  });
  const out = readFileSync(join(dir, "entry.txt"));
  rmSync(dir, { recursive: true, force: true });
  return out;
};
const first = run();
const second = run();
check("deterministic (two runs byte-identical)", first.equals(second));

// 3. Gate: UTF-8, 1-140 chars, not only whitespace, single line.
const text = first.toString("utf8");
check("valid UTF-8 round-trip", Buffer.from(text, "utf8").equals(first));
check("1-140 characters", text.length >= 1 && text.length <= 140, `${text.length} chars`);
check("not only whitespace", text.trim().length > 0);
check("single line (no newline)", !text.includes("\n"));

// 4. The line is the expected winning draft.
const expected =
  "Sorry, I can't make the 9 a.m. standup. My cat sat on my laptop, opened 14 tabs, and is now leading the meeting better than I ever did.";
check("winning line written verbatim", text === expected);

if (failures > 0) {
  console.error(`${failures} check(s) failed`);
  process.exit(1);
}
console.log("All checks passed.");
