// main.ts — rubiks-cube-solver-01-run-20261206 entry (Node 22).
// Reads MAKEFUN_INPUT_DIR (or /input) / <id> / cube.txt for every instance,
// writes MAKEFUN_OUTPUT_DIR (or /output) / <id> / solution.txt with the move
// string (half-turn metric, moves separated by spaces, trailing newline).
// A bad instance never crashes the run: it gets an empty solution.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createSolver, cubeFromFacelets, moveName } from './solver.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const solver = createSolver();
for (const id of readdirSync(I).sort()) {
  let text = '';
  try {
    const cube = cubeFromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
    if (cube) {
      // Node budget only (never the wall clock): 2M nodes/cube, 200k/leaf.
      // Local single-core total ~2.3 s for 10 cubes; practice score 632,291.
      // (v1 round 1 timed out at ~9 s local, so the official machine runs
      // ~12x slower; this budget keeps the official run near ~28 s.)
      const moves = solver.solveCube(cube, { nodes: 2000000, leafCap: 200000 });
      if (moves) text = moves.map(moveName).join(' ');
    }
  } catch {
    // Leave the solution empty; the run must finish every other instance.
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), text + '\n');
}
