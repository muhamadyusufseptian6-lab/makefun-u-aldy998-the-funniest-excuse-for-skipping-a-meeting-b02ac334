// SPDX-License-Identifier: MIT
// The Funniest Excuse for Skipping a Meeting — make.fun entry
// Writes a single funny excuse to $MAKEFUN_OUTPUT_DIR/entry.txt.
// Node 22, stdlib-only, deterministic: the same line on every run.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one self-contained excuse. The setup is a real meeting ritual
// (the 9 a.m. standup), the escalation is the cat taking over the laptop
// (sat on it, opened 14 tabs), and the twist lands in the last words — the
// cat is now leading the meeting better than the speaker ever did. Three
// beats, a concrete number, first-person voice, no meta about the bounty.
const ENTRY =
  "Sorry, I can't make the 9 a.m. standup. My cat sat on my laptop, opened 14 tabs, and is now leading the meeting better than I ever did.";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), ENTRY, "utf8");
