// Draws sheets of portraits with the game's own code, to look at. They are used
// in docs/design/names-and-portraits.md.
//   node tools/portrait-sheet.mjs    writes docs/design/portraits/*.png
import { chromium } from 'playwright';
import { build } from 'esbuild';
import * as colony from '../src/colony.js';
import { createStories } from '../src/stories.js';
import { makePersona, faceOf } from '../src/people-looks.js';
import { makeCatLook, portrait } from '../vendor/cat-colony-sim/src/ui/cat-looks.js';

const OUT = new URL('../docs/design/portraits/', import.meta.url).pathname,
  STYLE = `body{margin:0;padding:22px 26px;width:1000px;background:#fff;color:#3a2140;font:15px/1.3 system-ui,sans-serif}
h1{font-size:21px;margin:0 0 14px}h2{font-size:16px;margin:18px 0 8px}
.row{display:grid;grid-template-columns:repeat(8,1fr);gap:12px}figure{margin:0;text-align:center}
svg{background:#fbe7d8}figure svg{width:100%;border-radius:14px;display:block}
figcaption{margin-top:4px;font-size:13.5px;line-height:1.25}
figure canvas{width:84px;border-radius:9px;margin-top:5px}
.small{display:flex;flex-wrap:wrap;gap:8px}.small svg{width:34px;border-radius:8px}.cats svg{width:26px}`,
  // the same one as on the map
  corners = [],
  onMap = thing =>
    `<canvas width="156" height="156" data-map="${corners.push(thing) - 1}"></canvas>`,
  figure = (svg, text, thing) =>
    `<figure>${svg}${thing ? onMap(thing) : ''}<figcaption>${text}</figcaption></figure>`,
  row = items => `<div class="row">${items.join('')}</div>`,
  // the first ones that come up, not picked
  people = Array.from({ length: 40 }, (_, i) => {
    const random = colony.randomFrom(colony.scatter(i + 1)),
      age = Math.round(25 + random() * 40);
    return { age, ...makePersona(random, age) };
  });

// marks as in scars.js, chosen by hand to show each
const MARKS = [
  { tail: 1.2, nicks: 0, broken: false, droop: 0 },
  { tail: -1, nicks: 0, broken: false, droop: 0 },
  { tail: 0, nicks: 1, broken: false, droop: 0 },
  { tail: 0, nicks: 2, broken: false, droop: 0 },
  { tail: 0, nicks: 0, broken: true, droop: 0 },
  { tail: 0, nicks: 0, broken: false, droop: 1 },
  { tail: 1.4, nicks: 1, broken: true, droop: 0 },
  { tail: -1.3, nicks: 2, broken: false, droop: 0.6 },
];
// the cats a street starts with, and kittens and neutered cats made from them
colony.startColony(1002);
const cats = createStories(1002)
    .allLives()
    .map(life => {
      const coat = colony.coatOf(life.cat),
        look = makeCatLook(colony.randomForLook(1002, life.cat), coat);
      return { ...life, coat, look, female: colony.isFemale(life.cat) };
    }),
  catFigure = ({ name, look, coat, female }, change = {}, pose = 'awake') => {
    const state = { kitten: false, female, neutered: false, ...change };
    state.blueEyes = state.kitten; // as in the game
    return figure(
      portrait(coat, look, state),
      `<b>${name}</b><br>${coat.name}, ${female ? 'female' : 'male'}`,
      { coat, look, state, pose },
    );
  };

const sheets = {
  cats: `<h1>Portraits of cats</h1><p>These are the 36 cats that a street starts with, each with its figure on the map under the portrait.</p>${row(cats.map(cat => catFigure(cat)))}<h2>Eight of them as neutered cats, with the tip of the left ear cut</h2>${row(cats.slice(0, 8).map(cat => catFigure(cat, { neutered: true })))}<h2>The same eight as kittens</h2>${row(cats.slice(0, 8).map(cat => catFigure(cat, { kitten: true })))}<h2>Eight of them with marks: crooked tails, nicked ears, broken whiskers, and the bent whiskers of an older cat</h2>${row(cats.slice(16, 24).map((cat, i) => catFigure(cat, { wear: MARKS[i] })))}<h2>Eight of them asleep on the map</h2>${row(cats.slice(8, 16).map((cat, i) => catFigure(cat, {}, ['loaf', 'curled', 'sprawl'][i % 3])))}<h2>All of them at 26 px, the smallest size in the game</h2><div class="small cats">${cats.map(({ look, coat, female }) => portrait(coat, look, { kitten: false, female, neutered: false })).join('')}</div>`,
  people: `<h1>Portraits of people</h1><p>These are the first 40 people that the game draws, aged 25 to 65 like applicants. None were picked by hand. The figure of each on the map is under the portrait.</p>${row(people.map(({ name, age, look }) => figure(faceOf(look), `<b>${name}</b>, ${age}`, { person: look })))}<h2>The same people at 34 px, the smallest size in the game</h2><div class="small">${people.map(({ look }) => faceOf(look)).join('')}</div>`,
};

const { outputFiles } = await build({
  stdin: {
    contents:
      "export { drawCat, catView } from './vendor/cat-colony-sim/src/ui/cat-looks.js'; export { drawFromAbove } from './src/people-looks.js';",
    resolveDir: new URL('..', import.meta.url).pathname,
  },
  ...{ bundle: true, write: false, format: 'iife', globalName: 'game' },
});
const browser = await chromium.launch(),
  tab = await browser.newPage({ viewport: { width: 1052, height: 600 }, deviceScaleFactor: 2 });
for (const [name, html] of Object.entries(sheets)) {
  await tab.setContent(`<!doctype html><meta charset="utf-8"><style>${STYLE}</style>${html}`);
  await tab.addScriptTag({ content: outputFiles[0].text });
  await tab.evaluate(things => {
    for (const canvas of document.querySelectorAll('[data-map]')) {
      const { person, coat, look, state, pose } = things[canvas.dataset.map],
        pen = canvas.getContext('2d');
      pen.fillStyle = '#8fae6b';
      pen.fillRect(0, 0, 156, 156);
      pen.scale(4, 4);
      if (person)
        game.drawFromAbove(pen, { x: 19.5, y: 19, facing: -Math.PI / 2 }, person, [], false);
      else {
        Object.assign(game.catView, {
          ...{ newLook: () => look, wearOf: () => state.wear ?? null, collars: false },
        });
        const cat = { x: 19.5, y: 16, head: -Math.PI / 2, coat, fem: state.female, pose };
        cat.age = state.kitten ? 0 : 1e9;
        cat.neut = state.neutered;
        cat.sleep = pose !== 'awake';
        game.drawCat(pen, cat, 4);
      }
    }
  }, corners);
  await tab.screenshot({ path: `${OUT}${name}.png`, fullPage: true });
}
await browser.close();
