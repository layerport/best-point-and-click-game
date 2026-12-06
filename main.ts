// main.ts — the entrypoint for The Lantern Keeper's Last Light.
// Copies game/ and screenshots/ into the output directory and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22, standard library only. No network, no secrets, no chmod.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The caps the bounty scores against: the dossier text cap, the screenshot
// caps, and the game tree caps from the competition's RULES.txt.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function emptyOutputDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  // Never remove the output directory itself — it may be a mount.
  // Remove only what is inside it.
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(name: string): void {
  const src = join(REPO_ROOT, name);
  const dst = join(OUTPUT_DIR, name);
  if (!existsSync(src)) throw new Error(`main.ts: missing ${name}/ in the repository`);
  // dereference: true keeps the output tree free of symlinks, as the gate
  // requires plain files and directories only.
  cpSync(src, dst, { recursive: true, dereference: true });
}

emptyOutputDir(OUTPUT_DIR);
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
console.log(`wrote ${join(OUTPUT_DIR, 'dossier.json')} (${dossier.length} bytes)`);
