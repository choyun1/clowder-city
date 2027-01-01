// Copies the simulator into vendor/cat-colony-sim/ at a fixed commit.
//
//   node tools/copy-simulator.mjs <cat-colony-sim folder> <commit>
//
// The copy is never edited by hand. To change how cats behave, change the
// simulator in its own repository, then run this with the new commit.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [folder, commit] = process.argv.slice(2);
if (!folder || !commit) {
  console.error('usage: node tools/copy-simulator.mjs <cat-colony-sim folder> <commit>');
  process.exit(1);
}
const target = join(dirname(fileURLToPath(import.meta.url)), '..', 'vendor', 'cat-colony-sim');
const git = (...args) => execFileSync('git', ['-C', folder, ...args], { maxBuffer: 1 << 26 });

// everything in src/sim/, the drawing files, and the license
const files = git(
  'ls-tree',
  '-r',
  '--name-only',
  commit,
  'src/sim',
  'src/ui/looks.js',
  'src/ui/trees.js',
  'src/ui/home-shapes.js',
  'src/ui/buildings.js',
  'src/ui/land.js',
  'src/ui/paint.js',
  'src/ui/draw.js',
  'src/ui/cat-looks.js',
  'src/ui/animal-looks.js',
  'LICENSE',
)
  .toString()
  .trim()
  .split('\n');
const fullCommit = git('rev-parse', commit).toString().trim();

rmSync(target, { recursive: true, force: true });
for (const file of files) {
  const path = join(target, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, git('show', `${commit}:${file}`));
}
writeFileSync(
  join(target, 'VERSION.json'),
  JSON.stringify(
    { repository: 'https://github.com/choyun1/cat-colony-sim', commit: fullCommit },
    null,
    2,
  ) + '\n',
);
console.log(`copied ${files.length} files at ${fullCommit}`);
