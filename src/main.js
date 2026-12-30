// The page: the clock, the controls, the map and the side panel. It asks
// colony.js about the colony and stories.js about the cats' lives.
import * as colony from './colony.js';
import * as say from './messages.js';
import { createStories } from './stories.js';
import { portrait } from './portrait.js';
import { draw } from '../vendor/cat-colony-sim/src/ui/draw.js';
import { resize, seasonRepaint } from '../vendor/cat-colony-sim/src/ui/paint.js';

const SEED = 1002; // the hand-picked street; the same seed always plays out the same way
const FRAME_MS = 1000 / 30,
  STEP_BUDGET_MS = 26, // time a frame may spend running the colony before it draws
  CLICK_RANGE = 26; // px on the map

const $ = id => document.getElementById(id);
const map = $('map'), card = $('card');
let stories, followed, viewed, // followed and viewed are lives (stories.js)
  running = false, speed = 1, over = false,
  stepsOwed = 0, lastFrame = 0, frames = 0;

// ---------- text helpers ----------
const escapeHtml = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const logHtml = entries =>
  `<ol class="log">${entries.map(({ day, text }) => `<li><span>Day ${day}</span>${escapeHtml(text)}</li>`).join('')}</ol>`;
const looksOf = life => {
  const kind = colony.isKitten(life.cat) ? 'kitten' : colony.isFemale(life.cat) ? 'female' : 'male';
  return `${say.cap(colony.coatOf(life.cat).name)}, ${kind}`;
};

// ---------- the clock ----------
function setRunning(value) {
  running = value && !over;
  stepsOwed = 0;
  showControls();
}
function showControls() {
  $('pause').textContent = running ? 'Pause' : 'Play';
  $('pause').disabled = over;
  $('paused').hidden = running;
  for (const button of document.querySelectorAll('[data-speed]'))
    button.setAttribute('aria-pressed', String(Number(button.dataset.speed) === speed));
}
function setSpeed(value) {
  speed = value;
  colony.tellDrawingSpeed(value);
  showControls();
}

function advance(elapsed) {
  stepsOwed += (elapsed / 1000) * colony.STEPS_PER_SECOND * speed;
  const started = performance.now();
  while (stepsOwed >= 1 && running) {
    colony.runStep();
    stories.look();
    stepsOwed--;
    if (followed && followed.to) return showLifeStory(followed);
    if (!colony.livingCats().length) return finish(say.CLOSING.empty);
    if (colony.today() > colony.YEAR_DAYS) return finish(say.CLOSING.year(colony.livingCats().length));
    if (performance.now() - started > STEP_BUDGET_MS) break;
  }
  // a slow computer runs slower instead of falling further behind
  if (stepsOwed > speed * 15) stepsOwed = 0;
}

function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden || now - lastFrame < FRAME_MS - 3) return;
  const elapsed = Math.min(250, now - lastFrame);
  lastFrame = now;
  if (running) advance(elapsed);
  draw();
  placeTag();
  if (++frames % 8 === 0) {
    seasonRepaint();
    showPanels();
  }
}

// ---------- the map ----------
// the name of the followed cat, just above it
function placeTag() {
  const tag = $('tag'),
    visible = followed && !followed.to && !followed.cat.held;
  tag.hidden = !visible;
  if (!visible) return;
  const { x, y } = colony.positionOf(followed.cat),
    scale = map.clientWidth / colony.mapWidth();
  tag.textContent = followed.name;
  tag.style.transform = `translate(${x * scale}px, ${y * scale - 16}px) translate(-50%, -100%)`;
}
map.addEventListener('click', event => {
  const scale = colony.mapWidth() / map.clientWidth,
    box = map.getBoundingClientRect(),
    x = (event.clientX - box.left) * scale, y = (event.clientY - box.top) * scale;
  let nearest = null, distance = CLICK_RANGE;
  for (const cat of colony.livingCats()) {
    const at = colony.positionOf(cat), away = Math.hypot(at.x - x, at.y - y);
    if (away < distance && !cat.held) [nearest, distance] = [cat, away];
  }
  if (nearest) view(stories.lifeOf(nearest.id));
});

// ---------- the side panel ----------
function view(life) {
  viewed = life;
  colony.outlineOnMap(life && !life.to ? life.cat : null);
  showPanels();
}
function follow(life) {
  followed = life;
  view(life);
}

let shownCat = '', shownNews = '';
// replaces a part of the page only when its text has changed, so that
// scrolling and clicking are not disturbed several times a second
function put(element, html, before) {
  if (html !== before) element.innerHTML = html;
  return html;
}
const tie = (label, life) =>
  life ? `<p class="ties">${label} <button type="button" data-cat="${Number(life.id)}">${escapeHtml(life.name)}</button></p>` : '';

function catHtml(life) {
  if (!life) return '<p>Click a cat on the map to see who it is.</p>';
  const { cat } = life, gone = life.to !== null;
  let html = `<div class="who">${portrait(colony.coatOf(cat))}<div><h2>${escapeHtml(life.name)}</h2><p>${escapeHtml(looksOf(life))}</p></div></div>`;
  if (gone) html += `<p class="state">${escapeHtml(life.ending)}</p>`;
  else {
    const condition = colony.isStarving(cat) ? 'starving' : colony.isThin(cat) ? 'thin' : '';
    html += `<p class="state">${say.ACTIVITY[colony.activityOf(cat)]}${condition ? `. Looks ${condition}` : ''}</p>`;
  }
  const impressions = stories.impressions(life);
  html += `<p class="impressions">${escapeHtml(impressions.length ? impressions.join('. ') + '.' : say.NO_IMPRESSION)}</p>`;
  if (!gone) {
    const rival = colony.rivalOf(cat),
      friend = colony.friendIds(cat).map(stories.lifeOf).find(other => other && !other.to);
    html += tie('Often with', friend) + tie('Has been losing to', rival && stories.lifeOf(rival.id));
    html += life === followed
      ? ''
      : `<button id="follow" type="button">Follow ${escapeHtml(life.name)}</button>`;
  }
  return html + `<h3>${escapeHtml(life.name)}'s story</h3>` + logHtml([...life.story].reverse());
}

function showPanels() {
  if (!stories) return;
  const day = Math.min(colony.today(), colony.YEAR_DAYS),
    cats = colony.livingCats(), thin = cats.filter(colony.isThin).length;
  $('date').textContent = `${say.SEASONS[Math.min(3, Math.floor((day - 1) / 10))]}, day ${day} of ${colony.YEAR_DAYS}`;
  $('count').textContent = `${cats.length} ${cats.length === 1 ? 'cat' : 'cats'}${thin ? `, ${thin} thin` : ''}`;
  shownCat = put($('cat'), catHtml(viewed), shownCat);
  shownNews = put(
    $('news'),
    stories.news.length ? logHtml(stories.news) : '<li>Nothing yet.</li>',
    shownNews,
  );
}
$('cat').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'follow') follow(viewed);
  else view(stories.lifeOf(Number(button.dataset.cat)));
});

// ---------- cards over the map ----------
function openCard(html, onClose) {
  setRunning(false);
  card.innerHTML = html;
  card.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    card.close();
    onClose(button);
  };
  card.showModal();
}
card.addEventListener('cancel', event => event.preventDefault()); // a choice is needed

function showLifeStory(life) {
  openCard(
    `<div class="who">${portrait(colony.coatOf(life.cat))}<div><h2>${escapeHtml(life.name)}</h2><p>${escapeHtml(looksOf(life))}. ${say.lifeSpan(life.from, life.to)}</p></div></div>${logHtml(life.story)}<button class="main" type="button" autofocus>Continue</button>`,
    () => {
      followed = null;
      view(null);
      if (!colony.livingCats().length) finish(say.CLOSING.empty);
      // still paused, so there is time to pick another cat
    },
  );
}
function finish({ title, text }) {
  over = true;
  showPanels();
  openCard(
    `<h2>${escapeHtml(title)}</h2><p>${escapeHtml(text)}</p><button class="main" type="button" autofocus>Start again</button>`,
    start,
  );
}

// Five cats to choose from: as different in coat as the street allows, so
// that they are easy to tell apart on the map.
function introductions() {
  const chosen = [], coats = new Set();
  for (const life of stories.allLives()) {
    const color = colony.coatOf(life.cat).name.split(/,| and /)[0];
    if (coats.has(color) || chosen.length === 5) continue;
    coats.add(color);
    chosen.push(life);
  }
  for (const life of stories.allLives()) if (chosen.length < 5 && !chosen.includes(life)) chosen.push(life);
  return chosen;
}

function start() {
  over = false;
  followed = viewed = null;
  colony.startColony(SEED);
  stories = createStories(SEED);
  resize();
  setSpeed(1);
  showPanels();
  openCard(
    `<h2>${say.OPENING.title}</h2>${say.OPENING.paragraphs.map(text => `<p>${text}</p>`).join('')}<p><b>${say.OPENING.choose}</b></p><div class="choices">${introductions()
      .map(life => `<button type="button" data-cat="${Number(life.id)}">${portrait(colony.coatOf(life.cat))}<b>${escapeHtml(life.name)}</b><small>${escapeHtml(looksOf(life))}</small></button>`)
      .join('')}</div>`,
    button => follow(stories.lifeOf(Number(button.dataset.cat))), // still paused: the player presses Play
  );
}

$('pause').onclick = () => setRunning(!running);
for (const button of document.querySelectorAll('[data-speed]'))
  button.onclick = () => {
    setSpeed(Number(button.dataset.speed));
    setRunning(true);
  };
addEventListener('keydown', event => {
  if (event.code !== 'Space' || card.open || event.target.closest('button')) return;
  event.preventDefault();
  setRunning(!running);
});
let mapWidthShown = 0;
const mapSize = new ResizeObserver(() => {
  if (!stories || map.clientWidth === mapWidthShown) return;
  mapWidthShown = map.clientWidth;
  resize();
});
mapSize.observe(map);

start();
requestAnimationFrame(frame);
