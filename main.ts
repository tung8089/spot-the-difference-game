// Hand-in program for The Twin Atlas (make.fun spot-the-difference bounty).
//
// Copies game/ and screenshots/ from this repository into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and
// writes dossier.json with the kit's buildDossier, held to this bounty's
// caps. The copy is sorted and content-only, so two runs write identical
// bytes.

import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// This bounty's caps: 160 KiB of dossier text, 3–4 screenshots of at most
// 256 KiB, game/ at most 993 entries and 48 MiB, paths at most 1000 bytes.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Recursively copy a directory, entries in name order, files only. */
function copyTree(from: string, to: string): number {
  mkdirSync(to, { recursive: true });
  let copied = 0;
  const entries = readdirSync(from, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) {
      copied += copyTree(src, dst);
    } else if (entry.isFile()) {
      copyFileSync(src, dst);
      copied += 1;
    } else {
      throw new Error(`refusing to copy non-regular file: ${src}`);
    }
  }
  return copied;
}

const gameFiles = copyTree(join(repoDir, 'game'), join(outputDir, 'game'));
const shotFiles = copyTree(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'));
const dossier = buildDossier(repoDir, CAPS);
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(
  `The Twin Atlas: copied ${gameFiles} game files and ${shotFiles} screenshots; ` +
    `dossier.json is ${dossier.length} bytes.`,
);
