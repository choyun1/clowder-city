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
const map = $('map'),
  card = $('card');
let stories,
  viewed, // the life (stories.js) shown in the side panel, or null for the list of cats
  running = false,
  speed = 1,
  over = false,
  stepsOwed = 0,
  lastFrame = 0,
  frames = 0;

// ---------- text helpers ----------
const escapeHtml = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const logHtml = entries =>
  `<ol class="log">${entries.map(({ day, text, ids }) => `<li${ids && ids.some(id => stories.followed.has(stories.lifeOf(id))) ? ' class="mine"' : ''}><span>Day ${day}</span>${escapeHtml(text)}</li>`).join('')}</ol>`;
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
    if (!colony.livingCats().length) return finish(say.CLOSING.empty);
    if (colony.today() > colony.YEAR_DAYS)
      return finish(say.CLOSING.year(colony.livingCats().length));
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
  placeTags();
  if (++frames % 8 === 0) {
    seasonRepaint();
    showPanels();
  }
}

// ---------- the map ----------
// the names of the cats the player follows, each just above its cat
function placeTags() {
  const scale = map.clientWidth / colony.mapWidth(),
    shown = [...stories.followed].filter(life => !life.to && !life.cat.held),
    tags = $('tags');
  while (tags.children.length > shown.length) tags.lastChild.remove();
  while (tags.children.length < shown.length) tags.append(document.createElement('span'));
  shown.forEach((life, i) => {
    const { x, y } = colony.positionOf(life.cat),
      tag = tags.children[i];
    if (tag.textContent !== life.name) tag.textContent = life.name;
    const half = tag.offsetWidth / 2, // kept inside the map at its edges
      left = Math.max(half, Math.min(map.clientWidth - half, x * scale));
    tag.style.transform = `translate(${left}px, ${y * scale - 16}px) translate(-50%, -100%)`;
  });
}
map.addEventListener('click', event => {
  const scale = colony.mapWidth() / map.clientWidth,
    box = map.getBoundingClientRect(),
    x = (event.clientX - box.left) * scale,
    y = (event.clientY - box.top) * scale;
  let nearest = null,
    distance = CLICK_RANGE;
  for (const cat of colony.livingCats()) {
    const at = colony.positionOf(cat),
      away = Math.hypot(at.x - x, at.y - y);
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

let shownCat = '',
  shownNews = '',
  shownLife = null;
// replaces a part of the page only when its text has changed, so that
// scrolling and clicking are not disturbed several times a second
function put(element, html, before) {
  if (html !== before) element.innerHTML = html;
  return html;
}
const tie = (label, life) =>
  life
    ? `<p class="ties">${label} <button type="button" data-cat="${Number(life.id)}">${escapeHtml(life.name)}</button></p>`
    : '';

const conditionOf = cat =>
  colony.isThin(cat) ? 'thin' : colony.isOutOfEnergy(cat) ? 'hungry' : '';

// every cat, those the player follows first, then by name; the ones that are gone below
function listHtml() {
  const lives = stories
      .allLives()
      .sort(
        (a, b) => stories.followed.has(b) - stories.followed.has(a) || a.name.localeCompare(b.name),
      ),
    row = life => {
      const note = life.to ? `until day ${life.to}` : conditionOf(life.cat);
      return `<li><button type="button" data-cat="${Number(life.id)}">${portrait(colony.coatOf(life.cat))}<b>${escapeHtml(life.name)}</b>${stories.followed.has(life) ? '<i>following</i>' : ''}<small>${note}</small></button></li>`;
    },
    here = lives.filter(life => !life.to),
    gone = lives.filter(life => life.to);
  return `<h2>The cats</h2><ul class="cats">${here.map(row).join('')}</ul>${
    gone.length ? `<h2>No longer here</h2><ul class="cats">${gone.map(row).join('')}</ul>` : ''
  }`;
}

function catHtml(life) {
  if (!life) return listHtml();
  const { cat } = life,
    gone = life.to !== null;
  let html = `<button id="back" type="button">All cats</button><div class="who">${portrait(colony.coatOf(cat))}<div><h2>${escapeHtml(life.name)}</h2><p>${escapeHtml(looksOf(life))}</p></div></div>`;
  if (gone) html += `<p class="state">${escapeHtml(life.ending)}</p>`;
  else {
    const condition = conditionOf(cat);
    html += `<p class="state">${say.ACTIVITY[colony.activityOf(cat)]}${condition ? `. Looks ${condition}` : ''}</p>`;
  }
  const impressions = stories.impressions(life);
  html += `<p class="impressions">${escapeHtml(impressions.length ? impressions.join('. ') + '.' : say.NO_IMPRESSION)}</p>`;
  if (!gone) {
    const rival = colony.rivalOf(cat),
      friend = colony
        .friendIds(cat)
        .map(stories.lifeOf)
        .find(other => other && !other.to);
    html +=
      tie('Often with', friend) + tie('Has been losing to', rival && stories.lifeOf(rival.id));
    html += `<button id="follow" type="button" aria-pressed="${stories.followed.has(life)}">${stories.followed.has(life) ? 'Stop following' : 'Follow'} ${escapeHtml(life.name)}</button>`;
  }
  return html + `<h3>${escapeHtml(life.name)}'s story</h3>` + logHtml([...life.story].reverse());
}

function showPanels() {
  if (!stories) return;
  const day = Math.min(colony.today(), colony.YEAR_DAYS),
    cats = colony.livingCats(),
    thin = cats.filter(colony.isThin).length;
  $('date').textContent =
    `${say.SEASONS[Math.min(3, Math.floor((day - 1) / 10))]}, day ${day} of ${colony.YEAR_DAYS}`;
  $('count').textContent =
    `${cats.length} ${cats.length === 1 ? 'cat' : 'cats'}${thin ? `, ${thin} thin` : ''}`;
  if (viewed !== shownLife) $('cat').scrollTop = 0;
  shownLife = viewed;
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
  if (button.id === 'back') view(null);
  else if (button.id === 'follow') {
    if (!stories.followed.delete(viewed)) stories.followed.add(viewed);
    showPanels();
  } else view(stories.lifeOf(Number(button.dataset.cat)));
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

function finish({ title, text }) {
  over = true;
  showPanels();
  openCard(
    `<h2>${escapeHtml(title)}</h2><p>${escapeHtml(text)}</p><button class="main" type="button" autofocus>Start again</button>`,
    start,
  );
}

function start() {
  over = false;
  viewed = null;
  colony.startColony(SEED);
  stories = createStories(SEED);
  resize();
  setSpeed(1);
  showPanels();
  openCard(
    `<h2>${say.OPENING.title}</h2>${say.OPENING.paragraphs.map(text => `<p>${text}</p>`).join('')}<button class="main" type="button" autofocus>${say.OPENING.begin}</button>`,
    () => {}, // still paused: the player presses Play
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
