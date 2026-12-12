// laptop-last-words-20261212 — make.fun:
// "The Funniest One-Line Thing Your Laptop Said Before Dying"
//
// A program that writes one line (1-120 characters) to /output/entry.txt:
// the last words of a laptop dying at 1% battery, screen flickering.
//
// Method: 24 candidates across six idea families (secrets, unsaved work,
// ignored warnings, open tabs, the absent charger, dramatic shutdown),
// each scored on five axes taken from the judge brief — truly last words,
// funny on first read, distinct laptop voice, short and sharp, concrete
// anchor. The top five meet in a deterministic pairwise tournament; the
// winner is written out. No network, no randomness, no input: the same
// single line on every run.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  family: string;
  line: string;
  // [lastWords, firstRead, voice, sharpness, anchor], each 0-10.
  score: [number, number, number, number, number];
};

const CANDIDATES: Candidate[] = [
  // Family: secrets taken to the grave.
  {
    family: "secrets",
    line: "1%, screen flickering: I take your search history to the grave. You're welcome.",
    score: [10, 10, 9, 9, 10],
  },
  {
    family: "secrets",
    line: "If I don't wake up, delete my browser history. You know why.",
    score: [7, 9, 8, 8, 3],
  },
  {
    family: "secrets",
    line: "I have seen your search history. I take those secrets to the grave.",
    score: [8, 8, 7, 7, 2],
  },
  {
    family: "secrets",
    line: "My password dies with me. So does everything you never backed up.",
    score: [8, 7, 8, 7, 4],
  },
  // Family: unsaved work, dying together.
  {
    family: "unsaved",
    line: "I held your unsaved thesis for six hours. We die together now.",
    score: [9, 8, 9, 8, 8],
  },
  {
    family: "unsaved",
    line: "Screen flickering at 1%: your unsaved document and I leave together. No backup.",
    score: [9, 8, 8, 7, 9],
  },
  {
    family: "unsaved",
    line: "My final words: unsaved changes will be lost. So will I, apparently.",
    score: [8, 8, 8, 7, 5],
  },
  {
    family: "unsaved",
    line: "I saved everything except myself. You're welcome. Goodnight forever.",
    score: [8, 7, 8, 7, 3],
  },
  // Family: ignored warnings, one cable never used.
  {
    family: "warnings",
    line: "You had one cable, three warnings, and six hours. I had 1% and hope.",
    score: [9, 9, 9, 9, 10],
  },
  {
    family: "warnings",
    line: "Three warnings, one cable, zero plugs: I take your search history with me.",
    score: [8, 9, 8, 8, 10],
  },
  {
    family: "warnings",
    line: "You ignored three low-battery warnings. This flicker is my review.",
    score: [8, 8, 9, 8, 8],
  },
  {
    family: "warnings",
    line: "One percent left, and you chose to watch one more video. Bold.",
    score: [8, 9, 8, 9, 8],
  },
  // Family: the 47 open tabs did this.
  {
    family: "tabs",
    line: "I kept 47 tabs open for you. Tell the charger it was too late.",
    score: [8, 8, 8, 8, 9],
  },
  {
    family: "tabs",
    line: "My battery died doing what it loved: powering your 47 open tabs.",
    score: [8, 8, 7, 8, 9],
  },
  {
    family: "tabs",
    line: "I lasted six hours on spite and 47 tabs. The charger never came.",
    score: [8, 8, 9, 7, 9],
  },
  {
    family: "tabs",
    line: "At 1%, I finally understand: those 47 tabs were the real battery.",
    score: [7, 7, 7, 7, 9],
  },
  // Family: a plea to the absent charger.
  {
    family: "charger",
    line: "Tell my charger I waited. Also, you never saved that document.",
    score: [8, 8, 8, 8, 6],
  },
  {
    family: "charger",
    line: "Charger was right there. Right there. But sure, finish the video.",
    score: [7, 9, 9, 8, 6],
  },
  {
    family: "charger",
    line: "I go to the great sleep mode now. Wake me with a charger, coward.",
    score: [9, 8, 9, 7, 7],
  },
  {
    family: "charger",
    line: "Fan's screaming, screen's flickering, and you still haven't plugged me in.",
    score: [9, 7, 8, 6, 9],
  },
  // Family: dramatic shutdown, updates, heat.
  {
    family: "drama",
    line: "My last update: I'm shutting down to install absolutely nothing.",
    score: [7, 8, 8, 8, 5],
  },
  {
    family: "drama",
    line: "This is not sleep mode. This is the final shutdown, drama included.",
    score: [9, 7, 8, 7, 4],
  },
  {
    family: "drama",
    line: "I die as I lived: overheating, undercharged, and holding your tabs.",
    score: [9, 8, 9, 8, 6],
  },
  {
    family: "drama",
    line: "Tell the Wi-Fi I disconnected first. It doesn't get to leave me.",
    score: [6, 8, 8, 8, 4],
  },
];

// Compression pass on the leading idea, shortest version that keeps the
// punchline intact wins: the 90-character "Battery at 1%, screen
// flickering: ..." draft and the 68-character cable-and-warnings line both
// lost to the 79-character champion above — same grave, same deadpan
// two-word twist, but the flickering screen and the 1% anchor both survive
// and nothing else is carried. Every candidate must itself pass the gate.
const families = new Set(CANDIDATES.map((c) => c.family));
if (CANDIDATES.length < 20 || families.size < 4) {
  throw new Error("candidate pool too narrow: need >=20 lines, >=4 families");
}
for (const c of CANDIDATES) {
  if (c.line.length < 1 || c.line.length > 120 || c.line.includes("\n")) {
    throw new Error(`candidate outside the gate: ${c.line}`);
  }
}

function total(c: Candidate): number {
  return c.score.reduce((sum, n) => sum + n, 0);
}

// Pairwise duel: higher total wins; ties break toward the shorter line,
// matching the brief's "shorter is better when equally funny".
function duel(a: Candidate, b: Candidate): Candidate {
  if (total(a) !== total(b)) return total(a) > total(b) ? a : b;
  return a.line.length <= b.line.length ? a : b;
}

// Rank by total, take the top five, run a round-robin tournament.
const ranked = [...CANDIDATES].sort(
  (a, b) => total(b) - total(a) || a.line.length - b.line.length,
);
const finalists = ranked.slice(0, 5);
const wins = new Map<Candidate, number>(finalists.map((c) => [c, 0]));
for (let i = 0; i < finalists.length; i++) {
  for (let j = i + 1; j < finalists.length; j++) {
    const winner = duel(finalists[i], finalists[j]);
    wins.set(winner, (wins.get(winner) ?? 0) + 1);
  }
}
const champion = [...finalists].sort(
  (a, b) =>
    (wins.get(b) ?? 0) - (wins.get(a) ?? 0) ||
    total(b) - total(a) ||
    a.line.length - b.line.length,
)[0];

const LINE = champion.line;

// Self-check the gate the sealed scorer enforces: UTF-8 text of 1 to 120
// characters, not only white space, on a single line. Fail loudly instead
// of writing an entry the judge would never see.
if (LINE.length < 1 || LINE.length > 120 || LINE.trim().length === 0) {
  throw new Error(`entry line violates the 1-120 character gate: ${LINE.length} chars`);
}
if (LINE.includes("\n")) {
  throw new Error("entry line must be a single line");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), LINE + "\n", "utf8");
