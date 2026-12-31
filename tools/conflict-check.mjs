// Repeats merges to see which conflicts in src/main.js would remain if the file
// were split, or if its long lines of HTML were broken up and its imports sorted. For issue 57.
//
//   node tools/conflict-check.mjs <ours>:<theirs> ...     two commits each
//
// The split follows PLACES below: each top-level piece of the file goes to the
// file named there, and a new piece goes where the piece before it went. Both
// sides and the version they started from are split in the same way, and then
// each file is merged on its own. Nothing in the repository changes.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PLACES = {
  text: 'escapeHtml logHtml dollars plural choice tile stepper pounds setText bounce $',
  clock: 'MOST_SEEDS setRunning showControls setSpeed changeSpeed advance playedFor frame FRAME_MS',
  news: 'toldLast notices arrivedNow tellNews showNews addNotice dismiss countNotices dismissNews forgetNews openNews',
  people: 'catView drawPeople drawToy placeTags drawStaff',
  marks: 'lessMotion shake shownMarks HINT_SIZE trapHints trapHtml mapPxPerPx showMarks',
  pointing:
    'place bowlAt putDown pickedHere spotPicked isOffice whoIsAt pointedAt showPointed spotUnder',
  windows:
    'open visited openWindow tabbed windows pressed shownContent put opened actions press openCommand',
  cats: 'stateOf catFace looksOf viewCat viewAnimal bodyShown animalHtml animalsHtml tie conditionOf catsHtml listHtml adoptionHtml adoptionChoice catHtml',
  staff:
    'showEmployee knownHtml applicantHtml shownHtml historyHtml jobsHtml held dropCard hoursHtml employeeHtml doingOf staffHtml',
  supplies: 'foodHtml bowlsHtml trapsHtml',
  neighbors: 'moodOf neighborsHtml',
  money: 'loansHtml ledgerHtml',
  time: 'yourTimeHtml visitHtml councilHtml cityHtml',
  bar: 'DOING showCrew counted count showPanels',
  cards: 'openCard finish setUp start',
  sound: 'speaker showSound toggleMute',
  keys: 'PAN view',
};
const placeOf = Object.fromEntries(
  Object.entries(PLACES).flatMap(([file, names]) => names.split(' ').map(name => [name, file])),
);
const NAMED = /^(?:async )?(?:function|const|let) (\w+|\$)|^Object\.assign\((\w+)/;

const git = (...words) => execFileSync('git', words, { encoding: 'utf8', maxBuffer: 1e8 });
const folder = mkdtempSync(join(tmpdir(), 'conflict-check-'));

/** The top-level pieces of the file by the file they would go to. */
function split(text) {
  const files = {},
    imports = [];
  let file = 'clock',
    waiting = []; // comments, which belong to the piece after them
  for (const piece of text.split(/\n(?=[^\s})\]])/)) {
    if (/^import /.test(piece)) imports.push(piece);
    else if (/^\/\//.test(piece)) waiting.push(piece);
    else {
      const name = NAMED.exec(piece)?.slice(1).find(Boolean);
      file = placeOf[name] ?? file;
      (files[file] ??= []).push(...waiting, piece);
      waiting = [];
    }
  }
  // each file imports what it uses
  return Object.fromEntries(
    Object.entries(files).map(([each, pieces]) => {
      const body = pieces.join('\n'),
        used = imports.filter(line =>
          line
            .slice(6, line.lastIndexOf('from'))
            .match(/\w+/g)
            .some(name => new RegExp(`\\b${name}\\b`).test(body)),
        );
      return [each, [...used, body, ''].join('\n')];
    }),
  );
}
/** One HTML element or inserted value to a line. */
const breakUp = text => text.replace(/>(?=<|\$\{)|\}(?=<|\$\{)/g, '$&\n');
/** The imports in the order of the files they come from, so that new ones rarely meet. */
function sortImports(text) {
  const pieces = text.split(/\n(?=[^\s})\]])/),
    from = piece => piece.slice(piece.lastIndexOf('from')),
    isImport = piece => piece.startsWith('import '),
    sorted = pieces.filter(isImport).sort((a, b) => (from(a) < from(b) ? -1 : 1));
  return pieces.map(piece => (isImport(piece) ? sorted.shift() : piece)).join('\n');
}

/** How many places conflict when these three versions are merged. */
function conflicts(ours, base, theirs) {
  const names = [ours, base, theirs].map((text, i) => {
    const name = join(folder, String(i));
    writeFileSync(name, text);
    return name;
  });
  const { stdout } = spawnSync('git', ['merge-file', '-p', ...names], { encoding: 'utf8' });
  return stdout.match(/^<<<<<<< /gm)?.length ?? 0;
}
function inFiles(versions) {
  const parts = versions.map(split),
    found = [];
  for (const file of new Set(parts.flatMap(Object.keys))) {
    const count = conflicts(...parts.map(part => part[file] ?? ''));
    if (count) found.push(`${file} ${count}`);
  }
  return found.join(', ') || 'none';
}

console.log(
  '| Merge | Now | Lines broken up | And imports sorted | Split | Split, and lines broken up |\n|---|---|---|---|---|---|',
);
for (const pair of process.argv.slice(2)) {
  const [ours, theirs] = pair.split(':'),
    versions = [ours, git('merge-base', ours, theirs).trim(), theirs].map(commit =>
      git('show', `${commit}:src/main.js`),
    ),
    broken = versions.map(breakUp);
  console.log(
    `| ${pair} | ${conflicts(...versions)} | ${conflicts(...broken)} | ${conflicts(...broken.map(sortImports))} | ${inFiles(versions)} | ${inFiles(broken)} |`,
  );
}
