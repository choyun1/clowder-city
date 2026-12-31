// Draws sheets of portraits with the game's own code, to look at. They are used
// in docs/design/names-and-portraits.md.
//   node tools/portrait-sheet.mjs    writes docs/design/portraits/*.png
import { chromium } from 'playwright';
import * as colony from '../src/colony.js';
import { createStories } from '../src/stories.js';
import { portrait } from '../src/portrait.js';
import { makePersona, faceOf } from '../src/people-looks.js';

const OUT = new URL('../docs/design/portraits/', import.meta.url).pathname,
  STYLE = `body{margin:0;padding:22px 26px;width:1000px;background:#fff;color:#3a2140;font:15px/1.3 system-ui,sans-serif}
h1{font-size:21px;margin:0 0 14px}h2{font-size:16px;margin:18px 0 8px}
.row{display:grid;grid-template-columns:repeat(8,1fr);gap:12px}figure{margin:0;text-align:center}
svg{background:#fbe7d8}figure svg{width:100%;border-radius:14px;display:block}
figcaption{margin-top:4px;font-size:13.5px;line-height:1.25}
.small{display:flex;flex-wrap:wrap;gap:8px}.small svg{width:34px;border-radius:8px}.cats svg{width:26px}`,
  figure = (svg, text) => `<figure>${svg}<figcaption>${text}</figcaption></figure>`,
  row = items => `<div class="row">${items.join('')}</div>`,
  // the first ones that come up, not picked
  people = Array.from({ length: 40 }, (_, i) => {
    const random = colony.randomFrom(colony.scatter(i + 1)),
      age = Math.round(25 + random() * 40);
    return { age, ...makePersona(random, age) };
  });

// the cats a street starts with, and kittens and neutered cats made from them
colony.startColony(1002);
const cats = createStories(1002)
    .allLives()
    .map(life => ({ ...life, coat: colony.coatOf(life.cat), female: colony.isFemale(life.cat) })),
  catFigure = ({ name, look, coat, female }, state = {}) =>
    figure(
      portrait(coat, look, { kitten: false, female, neutered: false, ...state }),
      `<b>${name}</b><br>${coat.name}, ${female ? 'female' : 'male'}`,
    );

const sheets = {
  cats: `<h1>Portraits of cats</h1><p>These are the 36 cats that a street starts with.</p>${row(cats.map(cat => catFigure(cat)))}<h2>Eight of them as neutered cats, with the tip of the left ear cut</h2>${row(cats.slice(0, 8).map(cat => catFigure(cat, { neutered: true })))}<h2>The same eight as kittens</h2>${row(cats.slice(0, 8).map(cat => catFigure(cat, { kitten: true })))}<h2>All of them at 26 px, the smallest size in the game</h2><div class="small cats">${cats.map(({ look, coat, female }) => portrait(coat, look, { kitten: false, female, neutered: false })).join('')}</div>`,
  people: `<h1>Portraits of people</h1><p>These are the first 40 people that the game draws, aged 25 to 65 like applicants. None were picked by hand.</p>${row(people.map(({ name, age, look }) => figure(faceOf(look), `<b>${name}</b>, ${age}`)))}<h2>The same people at 34 px, the smallest size in the game</h2><div class="small">${people.map(({ look }) => faceOf(look)).join('')}</div>`,
};

const browser = await chromium.launch(),
  tab = await browser.newPage({ viewport: { width: 1052, height: 600 }, deviceScaleFactor: 2 });
for (const [name, html] of Object.entries(sheets)) {
  await tab.setContent(`<!doctype html><meta charset="utf-8"><style>${STYLE}</style>${html}`);
  await tab.screenshot({ path: `${OUT}${name}.png`, fullPage: true });
}
await browser.close();
