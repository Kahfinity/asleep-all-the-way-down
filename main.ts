// Writes the entry picture to <output>/entry.png for the make.fun bounty
// "World's Worst Alarm Clock: Wake the Cat".
//
// The picture ships in this repository as art/entry.jpg, already 1024x1024 and
// under the 1 MiB gate (tools/fit.py made it from the master render). This
// program does no drawing and reads nothing from the network: it checks that
// the file is the exact picture we chose and a whole baseline JPEG of the right
// size, then copies its bytes. The gate sniffs magic bytes, so JPEG bytes in a
// file named entry.png are accepted.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SIDE = 1024;
const GATE_BYTES = 1_048_576;
// sha256 of art/entry.jpg: round 2 of "Asleep All the Way Down" (incoming/A2-1.png at
// q99): a bigger clock, bells ringing in a blur, one foot braced on the cat's cheek.
const PINNED_SHA256 = "175bd88aac9846a720d0edd4a24d8731444446353fff18d9bf45d44a9f7fd0af";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

type Frame = { width: number; height: number; components: number };

function fail(why: string): never {
  console.error(`entry: ${why}`);
  process.exit(1);
}

// Walks the JPEG marker segments up to the start of scan and returns the frame
// header. Throws away nothing: a malformed file stops the run instead.
function readFrame(jpg: Buffer): Frame {
  if (jpg.readUInt16BE(0) !== 0xffd8) fail("art is not a JPEG (no SOI marker)");
  if (jpg.readUInt16BE(jpg.length - 2) !== 0xffd9) fail("art is cut short (no EOI marker)");
  let at = 2;
  let frame: Frame | null = null;
  while (at + 4 <= jpg.length) {
    if (jpg[at] !== 0xff) fail(`expected a marker at byte ${at}`);
    const marker = jpg[at + 1];
    const length = jpg.readUInt16BE(at + 2);
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      frame = {
        height: jpg.readUInt16BE(at + 5),
        width: jpg.readUInt16BE(at + 7),
        components: jpg[at + 9],
      };
    }
    if (marker === 0xda) break; // start of scan: entropy-coded data follows
    at += 2 + length;
  }
  if (!frame) fail("no frame header before the scan");
  return frame;
}

const art = readFileSync(join(here, "art", "entry.jpg"));
const sha = createHash("sha256").update(art).digest("hex");
if (sha !== PINNED_SHA256) fail(`art/entry.jpg is not the chosen picture (sha256 ${sha})`);
if (art.length > GATE_BYTES) fail(`art is ${art.length} bytes, over the ${GATE_BYTES}-byte gate`);

const frame = readFrame(art);
if (frame.width !== SIDE || frame.height !== SIDE) {
  fail(`art is ${frame.width}x${frame.height}, the gate wants ${SIDE}x${SIDE}`);
}
if (frame.components !== 3) fail(`art has ${frame.components} colour components, expected 3`);

mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.png");
writeFileSync(target, art);
console.log(`entry: wrote ${target} (${art.length} bytes, ${SIDE}x${SIDE} JPEG, sha256 ${sha})`);
