// Lumen Bloom — the hand-in program (Node 22, standard library only).
// It copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json with the vendored make.fun library, exactly as the kit
// asks. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes; the
// rest refuse an entry the scorer would refuse anyway (too many screenshots or
// one over 256 KiB; game/ over 993 files or 48 MiB, or a path over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`Lumen Bloom handed in: ${out}/dossier.json written.`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; list every problem a local run
  // can see, so one fix does not just uncover the next one.
  const found = localRefusals(out, caps);
  console.error(`main.ts: no dossier.json written (${found.length} problem${found.length === 1 ? '' : 's'}):`);
  for (const line of found) console.error(`  ${line}`);
  console.error(`(buildDossier stopped at: ${err.message})`);
  process.exitCode = 1;
}

// A light local mirror of the gate's caps: screenshot count and size, game/
// size and file count, and the index.html that must sit at game/'s root.
function localRefusals(dir: string, caps: DossierCaps): string[] {
  const found: string[] = [];
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    found.push('screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
    if (shots.length < 3) found.push(`screenshots/ holds ${shots.length} images (need 3 or 4)`);
    if (shots.length > 4) found.push(`screenshots/ holds ${shots.length} images (max 4)`);
    for (const name of shots) {
      const bytes = lstatSync(join(shotsDir, name)).size;
      if (bytes > 262144) found.push(`screenshots/${name} is ${bytes} bytes (max 262144)`);
    }
  }
  let entries = 0;
  let bytes = 0;
  const stack = [join(dir, 'game')];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      entries++;
      const path = join(current, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.isFile()) bytes += lstatSync(path).size;
      else found.push(`game/${path} is not a plain file or directory`);
    }
  }
  if (entries > 993) found.push(`game/ has ${entries} entries (max 993)`);
  if (bytes > 50331648) found.push(`game/ is ${bytes} bytes (max 50331648)`);
  if (!existsSync(join(dir, 'game', 'index.html'))) found.push('game/index.html is missing');
  return found;
}
