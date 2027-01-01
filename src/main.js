// The page: the clock, the controls, the map, and the windows over it. It asks
// colony.js about the colony, stories.js about the cats' lives, and
// program.js about the player's money, time, and standing.
// In the order of the file names, so that pull requests that add one rarely conflict.
import { createAnimals } from './animals.js';
import { bowlSign } from './bowl-sign.js';
import * as colony from './colony.js';
import { EVENTS } from './events.js';
import { HOMES } from './homes.js';
import { icon } from './icons.js';
import { WARNING } from './last-warning.js';
import { LENDERS, toPayBack } from './loans.js';
import { createMapView } from './map-view.js';
import * as say from './messages.js';
import { NEIGHBORS } from './neighbors.js';
import { jobShown, drawToy, drawLitter, drawGrave, GRAVE_SECONDS } from './people-jobs.js';
import { faceOf, drawFromAbove, PLAYER_LOOK } from './people-looks.js';
import { walkOf } from './people-walk.js';
import { BRANCHES, EFFECTS, planSpeed } from './plans.js';
import { createProgram, wageFor, JOBS, RULES, SCALES } from './program.js';
import { rattle } from './rattle.js';
import { catSums, sumsOf, toRemember } from './review.js';
import { wearOf } from './scars.js';
import { createSoundscape } from './soundscape.js';
import { createSpeaker } from './speaker.js';
import { createStories } from './stories.js';
import { createSurroundings } from './surroundings-view.js';
import { MARGIN } from './surroundings.js';
import { swellAt } from './swell.js';
import {
  trapSign,
  alertHtml,
  annoyedSign,
  CAGE_HEIGHT,
  ALERT,
  hasHint,
  hintClear,
} from './trap-sign.js';
import { TRAPS, spotFor } from './traps.js';
import { drawDrops } from './wet-cats.js';
import { isLong, TASK_HOURS, YOUR_DAY } from './your-day.js';
import { drawLargeAnimal, swoopPlace } from '../vendor/cat-colony-sim/src/ui/animal-looks.js';
import {
  roofLift,
  darknessNow,
  buildingsOn,
  paintBuilding,
} from '../vendor/cat-colony-sim/src/ui/buildings.js';
import {
  catView,
  catLookOf,
  drawCat,
  makeCatLook,
  portrait,
} from '../vendor/cat-colony-sim/src/ui/cat-looks.js';
import { draw } from '../vendor/cat-colony-sim/src/ui/draw.js';
import {
  paintDriveway,
  paintGrass,
  paintLawns,
  paintStream,
  paintWoodsFloor,
  paintWoodsTrees,
} from '../vendor/cat-colony-sim/src/ui/land.js';
import { landLook, treeLook, treeNumbers } from '../vendor/cat-colony-sim/src/ui/looks.js';
import { resize, seasonRepaint } from '../vendor/cat-colony-sim/src/ui/paint.js';
import { drawTree } from '../vendor/cat-colony-sim/src/ui/trees.js';

// The seed decides the street, its cats, and who applies: the same seed and the
// same choices always give the same game. Each new game gets one by chance, and
// the player can type another.
const MOST_SEEDS = 99999, // five digits are easy to read out and type
  newSeed = () => 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % MOST_SEEDS);
/** @returns the seed in this text, or null if there is none in it */
const seedIn = text => {
  const number = /^\s*\d+\s*$/.test(text ?? '') ? Number(text) : 0;
  return number >= 1 && number <= MOST_SEEDS ? number : null;
};
// Painting the map is most of what the page asks of a computer, so it is painted only as often
// as the movement needs, and not at all while nothing can change. Laptops got hot before.
const FRAME_MS = 1000 / 30, // the most pictures a second; a guess at what looks smooth enough
  REFRESH_MS = 7, // a little less than a screen takes at 120 pictures a second, to be ready for the next one
  FRAMES_AWAKE = 30, // drawn after a pause or after the player does something while paused: about a second
  PANELS_EVERY = 8, // frames
  STEP_BUDGET_MS = 26, // time a frame may spend running the colony before it draws
  CLICK_RANGE = 26, // px on the map
  SAME_SPOT = 10, // px on the screen; clicks closer together than this go through a pile
  SMALL_RANGE = 14, // the same for other small animals, and for anyone on the office, so that they do not get in the way
  LEAVING_MS = 170, // as long as .notice.leaving takes in styles.css
  MOST_NEWS = 7, // notifications at once; the others wait, and the history has all of them
  // seconds of play until good news and small news leave by themselves; a guess
  NEWS_STAYS = { info: 9, good: 14 },
  // makes every speed this much faster, for the test of the page
  HURRY = Number(new URLSearchParams(location.search).get('hurry')) || 1,
  // one event on day 2 instead of the three of the year, to try it out, such as ?event=frost
  TRIED = new URLSearchParams(location.search).get('event');

const $ = id => document.getElementById(id);
const map = $('map'),
  card = $('card');
let stories,
  animals,
  inspected = null, // what the Animal window shows: { kind, body } or { kind, regular }
  program,
  soundscape,
  viewed, // the life (stories.js) shown in the Cats window, or null for the list of cats
  chosen = null, // the staff member whose card was opened from the map; ringed there
  warnedOf = null, // the last warning whose card has been shown
  askedAbout = null, // the event whose card has been shown
  placing = null, // { trap } (a trap, or 'new'), { box }, { house }, { newBowl }, { bowl: null }, or { bowl }: what a click on the map puts down
  seed = seedIn(new URLSearchParams(location.search).get('seed')) ?? newSeed(),
  balanced = true, // the first applicants are equally good; the player's choice
  running = false,
  speed = 0.66,
  over = false,
  stepsOwed = 0,
  lastFrame = 0,
  frames = 0;

// ---------- text helpers ----------
// Joins HTML that is written over several lines, with each element on a line of its own, so that
// pull requests that change different elements rarely conflict. A line break and the spaces after
// it are left out, so a space that is wanted there is written ${' '}. The values are not changed.
const markup = (parts, ...values) =>
  String.raw({ raw: parts.map(part => part.replace(/\n\s*/g, '')) }, ...values);
const escapeHtml = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const logHtml = entries =>
  markup`
    <ol class="log">
      ${entries
        .map(
          ({ day, text, ids }) => markup`
        <li${ids && ids.some(id => stories.followed && stories.followed.id === id) ? ' class="mine"' : ''}>
          <span>Day ${day}</span>
          ${escapeHtml(text)}
        </li>
      `,
        )
        .join('')}
    </ol>
  `;
const stateOf = ({ cat, scars }) => ({
  wear: wearOf(scars, colony.today(), colony.yearsOf(cat)),
  kitten: colony.isKitten(cat),
  blueEyes: colony.isKitten(cat),
  female: colony.isFemale(cat),
  neutered: colony.isNeutered(cat),
});
const catFace = life => portrait(colony.coatOf(life.cat), catLookOf(life.cat), stateOf(life));
const looksOf = life => {
  const { kitten, female, wear } = stateOf(life),
    scars = say.scarsSeen(wear);
  return `${say.cap(colony.coatOf(life.cat).name)}, ${female ? 'female' : 'male'}${kitten ? ' kitten' : ''}${colony.isNeutered(life.cat) ? ', neutered' : ''}${scars ? `, with ${scars}` : ''}`;
};

// ---------- the clock ----------
function setRunning(value) {
  // stepsOwed stays as it is, so that nothing on the map shifts at a pause
  running = value && !over;
  wake();
  showControls();
}
function showControls() {
  $('pause').setAttribute('aria-pressed', String(!running));
  $('pause').disabled = over;
  $('paused').hidden = running;
  for (const button of document.querySelectorAll('[data-speed]')) {
    const chosen = Number(button.dataset.speed) === speed;
    button.setAttribute('aria-pressed', String(running && chosen));
    button.classList.toggle('next', !running && chosen); // the speed that Play will use
  }
}
function setSpeed(value) {
  speed = value;
  colony.tellDrawingSpeed(value);
  showControls();
}
/** One speed faster (1) or slower (-1). A paused game stays paused. */
function changeSpeed(direction) {
  const buttons = [...document.querySelectorAll('[data-speed]')];
  const next = buttons[buttons.findIndex(b => Number(b.dataset.speed) === speed) + direction];
  if (!next) return;
  // the ring around a button clicked earlier would look like a second chosen speed
  if (buttons.includes(document.activeElement)) next.focus();
  setSpeed(Number(next.dataset.speed));
}

function advance(elapsed) {
  stepsOwed += (elapsed / 1000) * colony.STEPS_PER_SECOND * speed * HURRY;
  const started = performance.now();
  while (stepsOwed >= 1 && running) {
    colony.rememberPlaces();
    program.step();
    const onlookers = program.onlookers();
    stories.look(onlookers);
    animals.look(onlookers, stories.encounters, stories.nameOf);
    soundscape.listen({ stories, program }, performance.now() / 1000, speed);
    for (const { cat, eye, worries } of program.collectChecked())
      stories.checkedOn(cat, eye, worries);
    for (const { cat, eye, name } of program.collectPlayed()) stories.playedWith(cat, eye, name);
    for (const { id, name } of program.collectBuried()) stories.buriedBy(id, name);
    for (const { cat, trip, name } of program.collectVetted()) stories.takenToVet(cat, name, trip);
    for (const cat of program.collectLetters()) stories.letterAbout(cat);
    tellNews();
    stepsOwed--;
    if (program.dismissed) return finish(closingOf());
    if (program.ruined) return finish(say.CLOSING.ruined);
    if (!colony.livingCats().length) return finish(say.CLOSING.empty);
    if (colony.today() > colony.YEAR_DAYS)
      return finish(
        say.CLOSING.year(
          colony.livingCats().length,
          Math.round(program.confidence),
          program.loans.owed(),
        ),
      );
    if (program.warning && program.warning !== warnedOf) return showWarning();
    if (program.question && program.question !== askedAbout) return showEvent();
    if (performance.now() - started > STEP_BUDGET_MS) break;
  }
  // a slow computer runs slower instead of falling further behind
  if (stepsOwed > Math.max(2, speed * HURRY * 15)) stepsOwed = 0;
}

// ---------- notifications at the top right ----------
// The clock keeps running when something happens: noticing it is up to the player. News
// makes no sound, so each notification drops in with a bounce. It shows a few words; the
// whole sentence appears under the mouse, and a click opens the window it is about.
let toldLast = null; // the newest line that has had its notification
const notices = new Map(); // each notification on the page: { line, text, seen }
const arrivedNow = new Set(); // staff whose faces should bounce
function tellNews() {
  for (const { place, about, ...message } of program.collectNews())
    stories.announce(message, place, about);
  for (const employee of program.collectArrivals()) arrivedNow.add(employee);
}
function showNews() {
  // the list keeps only its newest lines, so all of them can be newer than the last one told
  const at = stories.news.indexOf(toldLast),
    fresh = at < 0 ? stories.news : stories.news.slice(0, at);
  toldLast = stories.news[0] ?? null;
  for (const line of [...fresh].reverse()) addNotice(line);
  for (const [notice, shown] of notices) {
    const { line } = shown,
      stays = NEWS_STAYS[line.look];
    // the line changes when more cats leave on the same day
    if (line.text !== shown.text) {
      shown.text = line.text;
      shown.seen = playedFor;
      notice.querySelector('b').textContent = line.short;
      notice.querySelector('.full').textContent = line.text;
      bounce(notice);
    }
    // the time starts again while the mouse is on it
    if (notice.matches(':hover, :focus-within')) shown.seen = playedFor;
    // what needed the player was about a day that is over by now
    if (
      stays ? playedFor - shown.seen > stays : line.look === 'ask' && line.day < colony.today() - 1
    )
      dismiss(notice);
  }
}
// Starts choosing a spot for another cat house, or shows why there can be none now.
function buyHouse() {
  if (program.houseRefusal()) openWindow('houses');
  else place({ house: 'new' });
}
function addNotice(line) {
  const { text, short, look, picture, subject, needsVet } = line,
    vetPrice = () => say.VET.now(dollars(program.tripPrice('treat'))),
    notice = document.createElement('div');
  notice.className = `notice ${look}`;
  notice.innerHTML = markup`
    <button type="button" class="read">
      ${icon(picture)}
      <b>${escapeHtml(short)}</b>
      <span class="full">${escapeHtml(text)}</span>
    </button>
    ${needsVet ? `<button type="button" class="send">${vetPrice()}</button>` : ''}
    <button type="button" class="shut" aria-label="Dismiss">×</button>
  `;
  // newer news on the same subject takes the place of the older one, but every death counts
  if (look !== 'grave')
    for (const [other, shown] of notices) if (shown.line.subject === subject) dismiss(other);
  notices.set(notice, { line, text, seen: playedFor });
  $('news').prepend(notice);
  if (look === 'bad' || look === 'ask') bounce($('history'));
  countNotices();
}
function dismiss(notice) {
  notices.delete(notice);
  notice.classList.add('leaving');
  setTimeout(() => notice.remove(), LEAVING_MS);
  countNotices();
}
// When there are too many, those that would leave by themselves make room first. The rest wait.
function countNotices() {
  // but never the newest, which nobody has seen yet
  const passing = [...notices].slice(0, -1).filter(([, { line }]) => NEWS_STAYS[line.look]);
  while (notices.size > MOST_NEWS && passing.length) {
    const [oldest] = passing.shift();
    notices.delete(oldest);
    oldest.remove();
  }
  [...notices.keys()].reverse().forEach((notice, i) => (notice.hidden = i >= MOST_NEWS));
  const waiting = notices.size - MOST_NEWS;
  $('clear').hidden = notices.size < 2;
  $('clear').innerHTML = `${waiting > 0 ? `+${waiting} more. ` : ''}Clear all <kbd>X</kbd>`;
}
// Everything stays in the history.
function dismissNews() {
  [...notices.keys()].reverse().forEach((notice, i) => {
    notices.delete(notice);
    setTimeout(() => dismiss(notice), i * 35); // one after the other
  });
  countNotices();
}
function forgetNews() {
  notices.clear();
  $('news').replaceChildren();
  toldLast = null;
  arrivedNow.clear();
  countNotices();
}
$('news').addEventListener('click', event => {
  const notice = event.target.closest('.notice'),
    shown = notices.get(notice);
  if (!shown || placing) return;
  dismiss(notice);
  if (event.target.closest('.read')) openNews(shown.line);
  if (event.target.closest('.send')) sendIll(shown.line.ids[0]);
});
$('news').addEventListener('contextmenu', event => {
  const notice = event.target.closest('.notice');
  if (!notice) return;
  event.preventDefault();
  if (notices.has(notice)) dismiss(notice);
});
$('clear').onclick = dismissNews;
// Sends a cat to the vet from its notification. If it cannot go now, its card says why.
function sendIll(id) {
  const life = stories.lifeOf(id);
  if (life.to || program.vetRefusal(life.cat, 'treat')) return viewCat(life);
  program.sendToVet(life.cat, 'treat');
  showPanels();
}
function bounce(element) {
  element.classList.remove('bounce');
  void element.offsetWidth; // so that it starts again
  element.classList.add('bounce');
}

function openNews({ place, about, ids }) {
  if (!place && ids.length > 1) {
    open.tabs.cats = 'No longer here'; // several cats that left
    viewed = null;
    return openWindow('cats');
  }
  if (!place) return viewCat(stories.lifeOf(ids[0]));
  if (place === 'staff') {
    const same = other => other.person === about?.person; // they may have been hired since
    chosen = program.staff.find(same) ?? null;
    asked = Math.max(0, program.applicants.findIndex(same));
  }
  openWindow(place);
}

// How a trap with a cat in it moves now. It holds still at a pause, and for players who have
// asked their computer for less movement.
let playedFor = 0; // seconds, not counting pauses
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
const shake = id =>
  lessMotion.matches
    ? { x: 0, tilt: 0 }
    : rattle(playedFor - (trapHints.get(id)?.since ?? playedFor) - ALERT, id);
const trapShift = trap => {
  const place = program.traps.places.find(({ open }) => open === trap);
  return place ? shake(place.id).x : 0;
};

// What the parts of the page do in every frame. Each part adds its own work beside its code
// further down, and it is done in that order: first what is drawn on the map, then the rest.
const whileDrawing = [],
  afterDrawing = [];
let framesAwake = FRAMES_AWAKE, // still to be drawn while paused
  asleep = false; // no more frames are asked for until something happens
// Call when something on the map may have changed while the game is paused.
function wake() {
  framesAwake = FRAMES_AWAKE;
  if (!asleep) return;
  asleep = false;
  lastFrame = performance.now(); // the time asleep was not played
  requestAnimationFrame(frame);
}
const ACTS = ['pointermove', 'pointerdown', 'pointerup', 'keydown', 'keyup', 'wheel', 'click'];
for (const act of [...ACTS, 'input', 'change'])
  addEventListener(act, wake, { capture: true, passive: true });
document.addEventListener('visibilitychange', wake);
function frame(now) {
  // A timer and not every refresh of the screen, because asking for a frame has a cost even if
  // nothing is drawn in it.
  if (running || framesAwake-- > 0)
    setTimeout(() => requestAnimationFrame(frame), FRAME_MS - REFRESH_MS);
  else asleep = true;
  if (document.hidden) return;
  const elapsed = Math.max(0, Math.min(250, now - lastFrame));
  lastFrame = now;
  if (running) {
    advance(elapsed);
    playedFor += elapsed / 1000;
  }
  const moment = {
    seconds: running ? elapsed / 1000 : 0, // played since the last frame
    share: Math.min(1, stepsOwed), // of the way to the next step
  };
  colony.drawBetween(
    moment.share,
    passers => {
      surroundings.showPassers(passers, colony.carsPassing(moment.share), colony.forgetCar);
      colony.withoutOwnDrawings(draw);
      for (const work of whileDrawing) work(moment);
    },
    trapShift,
  );
  for (const work of afterDrawing) work(moment);
  if (++frames % PANELS_EVERY === 0) {
    seasonRepaint();
    showPanels();
  }
}

// ---------- the map ----------
// The simulator draws the map with its cats, which look like their portraits. The
// game decides these things about them:
Object.assign(catView, {
  newLook: cat => makeCatLook(colony.randomForLook(seed, cat), colony.coatOf(cat)),
  wearOf(cat) {
    const life = stories.lifeOf(cat.id);
    return life ? stateOf(life).wear : null;
  },
  // Against people, whose size is in people-looks.js. Guesses until played.
  animalSize: 0.5,
  bowlSize: 0.4,
  smallestWalker: 1.5, // cats step with their paws even on a small screen
  mouseSize: 0.35, // many and small, so they read as a crowd
  collars: false, // they would give away what the player has to find out by watching
  wounds: false, // only a check on the cat finds those
  // Until they are grown: a change at weaning would tell the player that the mother
  // can be trapped again.
  blueEyesUntil: () => colony.GROWN_AGE,
});
// The land past the edges of the map.
const surroundings = createSurroundings($('around'), {
  buildingsOn,
  darknessNow,
  drawCat,
  drawLargeAnimal,
  drawTree,
  landLook,
  paintBuilding,
  paintDriveway,
  paintGrass,
  paintLawns,
  paintStream,
  paintWoodsFloor,
  paintWoodsTrees,
  treeLook,
  treeNumbers,
});
afterDrawing.push(() => {
  surroundings.keepUp();
  if (frames % PANELS_EVERY === 0) surroundings.shade(colony.layersOverMap());
});
// Staff look like their portraits too, so the game draws people itself, on the
// canvas as the simulator leaves it: in map px.
const graves = []; // where someone has just buried a cat, and for how many seconds
let opening = new Map(); // traps that someone is opening, and how far they are
function drawPeople({ seconds, share }) {
  const layers = colony.layersOverMap(),
    pen = map.getContext('2d'),
    player = colony.playerOut(),
    toDraw = [],
    helpers = program.helpers.filter(({ person }) => colony.isOut(person)),
    show = (worker, look, name, isChosen) => {
      const { person, doing } = worker,
        job = jobShown(worker, share);
      let toy = null;
      if (job && doing.cat) {
        job.target = seenAt(doing.cat); // up on the roof, for a cat in a building
        if (job.kind === 'play' && job.isThere) {
          const { x, y } = colony.toyOf(doing.cat);
          toy = { x, y: y - roofLift(doing.cat) };
        }
      }
      if (job?.kind === 'yard') drawLitter(pen, job, layers);
      if (job?.kind === 'trap' && job.isThere) opening.set(doing.opens, job.done);
      if (job?.kind === 'bury' && job.isThere) {
        drawGrave(pen, job.target, job.done, 0, layers);
        digging.set(person, { body: doing.buries, spot: job.target });
      } else if (digging.has(person)) {
        // the cat is gone once they are done; if they had to leave early, it still lies there
        const { body, spot } = digging.get(person);
        if (!colony.isLying(body)) graves.push({ ...spot, age: 0 });
        digging.delete(person);
      }
      const shown = walkOf(
        person,
        { ...colony.positionOf(person), facing: colony.facingOf(person) },
        {
          ...{ pouring: colony.poursInto(person), beside: colony.bowlBeside(person), job },
          toy,
        },
        seconds,
        speed,
      );
      toDraw.push(() => {
        drawFromAbove(pen, { ...shown, name }, look, layers, isChosen);
        drawToy(pen, shown, layers);
      });
    };
  opening = new Map();
  if (player)
    show(
      helpers.find(({ person }) => person === player) ?? { person: player, doing: null },
      PLAYER_LOOK,
      'You',
      false,
    );
  for (const employee of program.staff)
    if (helpers.includes(employee))
      show(employee, employee.look, employee.name, employee === chosen && open.name === 'staff');
  for (const grave of graves) {
    grave.age += seconds;
    drawGrave(pen, grave, 1, grave.age, layers);
  }
  while (graves[0]?.age > GRAVE_SECONDS) graves.shift();
  for (const drawOne of toDraw) drawOne(); // over the litter and the graves
}
whileDrawing.push(drawPeople);
const digging = new Map(); // who is burying which cat, and where
// Where someone is drawn. The simulator shows a cat resting inside a building up on its roof.
function seenAt(body) {
  const { x, y } = colony.positionOf(body);
  return { x, y: colony.livingCats().includes(body) ? y - roofLift(body) : y };
}
// The same for another animal. A hawk or owl flies in, strikes, and climbs away again.
function spotOf(body) {
  if (body.owl === undefined) return colony.positionOf(body);
  const { x, y, lift } = swoopPlace(body);
  return { x, y: y - lift };
}
function drawWetCats() {
  const pen = map.getContext('2d'),
    size = mapPxPerPx();
  for (const cat of colony.livingCats())
    if (colony.isWetCat(cat))
      drawDrops(pen, seenAt(cat), cat.id, lessMotion.matches ? 0 : playedFor, size);
}
whileDrawing.push(drawWetCats);
// Opens someone's card.
function showEmployee(employee) {
  viewed = null;
  colony.outlineOnMap(null); // no cat is outlined at the same time
  chosen = employee;
  openWindow('staff');
}
// the name of the cat the player follows, just above it
function placeTags() {
  const office = colony.officeBox(); // over the word the simulator writes under the house
  $('officeSign').style.left = `${((office.x + office.w / 2) / colony.mapWidth()) * 100}%`;
  $('officeSign').style.top =
    `${((office.y + office.h + 23) / colony.mapWidth()) * map.clientWidth}px`;
  const scale = map.clientWidth / colony.mapWidth(),
    shown = [stories.followed].filter(life => life && !life.to && !life.cat.held),
    tags = $('tags');
  while (tags.children.length > shown.length) tags.lastChild.remove();
  while (tags.children.length < shown.length) tags.append(document.createElement('span'));
  shown.forEach((life, i) => {
    const { x, y } = seenAt(life.cat),
      tag = tags.children[i];
    if (tag.textContent !== life.name) tag.textContent = life.name;
    const half = tag.offsetWidth / 2, // kept inside the map at its edges
      left = Math.max(half, Math.min(map.clientWidth - half, x * scale));
    tag.style.transform = `translate(${left}px, ${y * scale - 16}px) translate(-50%, -100%)`;
  });
}
whileDrawing.push(placeTags); // the name moves with its cat
// The bowls, the traps, the houses of annoyed neighbors, a bowl about to be moved, and
// what helps the player choose a spot. Drawn over the simulator's own map.
let shownMarks = '';
// The words by a trap whose state has just changed. They fade while the game is playing.
const HINT_SIZE = 12, // px on the screen
  HINT_OPACITY = 0.7;
const trapHints = new Map(); // by trap id: { kind, text, since }
function trapHtml(trap, taken) {
  const size = HINT_SIZE * mapPxPerPx();
  const { id, spot } = trap;
  if (!spot) {
    trapHints.delete(id);
    return '';
  }
  const state = program.trapState(trap),
    { kind } = state,
    [x, y] = spot;
  if (trapHints.get(id)?.kind !== kind)
    trapHints.set(id, {
      kind,
      text: hasHint(kind) && say.STREET.trapSign(state),
      since: playedFor,
    });
  const { text, since } = trapHints.get(id),
    clear = text ? hintClear(playedFor - since) : 0,
    words = (down, what, more = '') =>
      markup`
        <text x="${inside(String(what))}" y="${y + down}" font-size="${size.toFixed(1)}"${more}>
          ${escapeHtml(what)}
        </text>
      `,
    // the middle of the words, moved so that they stay on the map; a letter is about 0.6 of its height wide
    inside = what => {
      const half = what.length * size * 0.3;
      return Math.max(half, Math.min(colony.mapWidth() - half, x));
    };
  let html = trapSign(spot, id, kind, trapShadow(), opening.get(trap) ?? null);
  if (kind === 'caught') html += alertHtml(spot, playedFor - since);
  if (clear) {
    // below the words of a trap close by, which would cover these
    let down = 16 + size;
    while (taken.some(([a, b]) => Math.abs(a - x) < 14 * size && Math.abs(b - y - down) < size))
      down += size * 1.2;
    taken.push([x, y + down]);
    html += words(down, text, ` class="hint" opacity="${(clear * HINT_OPACITY).toFixed(2)}"`);
  }
  // its number matters only beside the list of traps
  else if (open.name === 'traps') html += words(16 + size, id, ' class="hint"');
  return html;
}
// dark in the sun, weak in rain, and gone at night, like the simulator's own
const trapShadow = () => colony.shadowOf(CAGE_HEIGHT, darknessNow());
const mapPxPerPx = () => colony.mapWidth() / map.clientWidth; // on the screen
function showMarks() {
  const width = colony.mapWidth(),
    circle = (x, y, r, look) => `<circle cx="${x}" cy="${y}" r="${r}" ${look}/>`,
    line = 'stroke="#fff" stroke-width="3" stroke-dasharray="9 7"',
    { residents, isAnnoyed } = program.neighbors,
    { bowlMove } = program;
  let html = '';
  for (const bowl of colony.bowlsOut())
    html += bowlSign(bowl, colony.howFull(bowl), colony.isFilledToday(bowl));
  if (placing?.bowl || placing?.newBowl || placing?.house)
    for (const { neighbor } of residents)
      html += circle(neighbor.x, neighbor.y, NEIGHBORS.hears, 'fill="#b3202c" fill-opacity="0.22"');
  if (placing?.house || placing?.box) {
    // the house itself follows the pointer, green where it fits
    if (pointer) {
      const [x, y] = onMap(pointer),
        fits = colony.canPutHouse([x, y]);
      html += markup`
        <rect x="${(x - 11).toFixed(1)}" y="${(y - 8).toFixed(1)}" width="22" height="16" rx="2" fill="${fits ? '#3f8f78' : '#b3202c'}" fill-opacity="0.75" stroke="#fff" stroke-width="2"/>
      `;
    }
  } else if (placing?.newBowl) {
    // where the bowl would stand follows the pointer, green where it can
    if (pointer) {
      const [x, y] = onMap(pointer),
        color = program.newBowlRefusal([x, y]) ? '#b3202c' : '#3f8f78';
      html += circle(
        x.toFixed(1),
        y.toFixed(1),
        9,
        `fill="${color}" fill-opacity="0.75" stroke="#fff" stroke-width="2"`,
      );
    }
  } else if (placing?.bowl) {
    html += circle(placing.bowl.x, placing.bowl.y, RULES.bowlRange, `fill="none" ${line}`);
  } else if (placing && 'bowl' in placing)
    for (const { x, y } of colony.bowlsOut()) html += circle(x, y, 30, `fill="none" ${line}`);
  if (placing?.trap)
    for (const { x, y } of colony.bowlsOut())
      html +=
        circle(x, y, TRAPS.fair, `fill="#fff" fill-opacity="0.1" ${line}`) +
        circle(
          x,
          y,
          TRAPS.good,
          'fill="#3f9b57" fill-opacity="0.35" stroke="#fff" stroke-width="3"',
        );
  if (bowlMove) {
    const { bowl, spot } = bowlMove;
    html += markup`
      <line x1="${bowl.x}" y1="${bowl.y}" x2="${spot[0]}" y2="${spot[1]}" ${line}/>
      ${circle(...spot, 9, `fill="#3d7cc9" fill-opacity="0.6" ${line}`)}
    `;
  }
  const taken = []; // where there are words already
  for (const trap of program.traps.places) html += trapHtml(trap, taken);
  for (const resident of residents)
    if (isAnnoyed(resident))
      html += annoyedSign([resident.neighbor.x, resident.neighbor.y - 12], resident.name);
  const body = open.name === 'animal' && !placing && bodyShown();
  if (body) {
    const { x, y } = spotOf(body);
    html += circle(x.toFixed(1), y.toFixed(1), 17, 'fill="none" stroke="#fff" stroke-width="3"');
  }
  if (pointedAt) {
    const { x, y } = seenAt(pointedAt);
    html += circle(
      x.toFixed(1),
      y.toFixed(1),
      15,
      'fill="none" stroke="#f0843a" stroke-width="2.5"',
    );
  }
  if (html !== shownMarks) {
    $('marks').setAttribute('viewBox', `0 0 ${width} ${colony.mapHeight()}`);
    $('marks').innerHTML = html;
  }
  shownMarks = html;
}
afterDrawing.push(() => {
  for (const cage of $('marks').querySelectorAll('[data-rattle]')) {
    const { x, tilt } = shake(Number(cage.dataset.rattle));
    cage.setAttribute('transform', `translate(${x.toFixed(2)} 0) rotate(${tilt.toFixed(2)})`);
  }
});
// Starts or stops choosing a spot on the map.
function place(what, note = '') {
  placing = what;
  $('placing').hidden = !what;
  // nothing should cover the spots to choose from
  for (const id of ['corner', 'dock', 'crew']) $(id).classList.toggle('away', Boolean(what));
  $('window').hidden = Boolean(what) || !open.name;
  if (what)
    $('placing').textContent =
      `${note || (what.box ? say.YEAR_EVENTS.place : what.house ? say.HOUSES.place : what.newBowl ? say.STREET.placeNewBowl : what.trap ? say.STREET.placeTrap : what.bowl ? say.STREET.placeBowl : say.STREET.pickBowl)} ${say.STREET.stop}.`;
  showMarks();
}
// the bowl here, if any: within this many map px, which takes in its sign
const bowlAt = (x, y, range) =>
  colony.bowlsOut().find(bowl => Math.hypot(bowl.x - x, bowl.y - y) < range);
// where the mouse is, in map px
function onMap({ clientX, clientY }) {
  const box = map.getBoundingClientRect(),
    scale = colony.mapWidth() / box.width;
  return [(clientX - box.left) * scale, (clientY - box.top) * scale];
}
function putDown(x, y) {
  if (placing.trap) {
    if (!colony.canStandAt([x, y])) return place(placing, say.STREET.ground);
    if (placing.trap !== 'new') program.traps.put(placing.trap, [x, y]);
    // the money may have gone, or collectors come, since the button was clicked
    else if (!program.buyTrap([x, y])) return place(placing, say.STREET.cannotBuyTrap);
  } else if (placing.box) {
    if (!program.placeBox([x, y])) return place(placing, say.HOUSES.ground);
    return place(program.boxesLeft ? { box: true } : null);
  } else if (placing.house) {
    const stands =
      placing.house === 'new' ? program.buyHouse([x, y]) : program.moveHouse(placing.house, [x, y]);
    if (!stands) return place(placing, say.HOUSES.ground);
    place(null);
    return openWindow('houses');
  } else if (placing.newBowl) {
    const refused = program.newBowlRefusal([x, y]);
    if (refused) return place(placing, say.STREET[refused]);
    // the money may have gone, or collectors come, since the button was clicked
    if (!program.buyBowl([x, y])) return place(placing, say.STREET.cannotBuy);
  } else if (!placing.bowl) {
    const bowl = bowlAt(x, y, 40);
    return bowl ? place({ bowl }) : place(placing, say.STREET.noBowl);
  } else {
    const refused = program.bowlRefusal(placing.bowl, [x, y]);
    if (refused) return place(placing, say.STREET[refused]);
    program.moveBowl(placing.bowl, [x, y]);
  }
  place(null);
  showPanels();
}
// Cats pile up at the bowls. A ring and a name show whom a click will pick, and
// clicking again on the same spot goes through everyone within reach.
const pickedHere = new Set(); // since the pointer came to this spot
let spotPicked = null, // where that is, in px of the window
  pointer = null; // where the mouse is over the map, or null
const isOffice = (x, y) => {
  const office = colony.officeBox();
  return (
    x > office.x - 2 &&
    x < office.x + office.w + 2 &&
    y > office.y - 2 &&
    y < office.y + office.h + 2
  );
};
/** @returns {{ picked: object | null, count: number }} whom a click here picks, out of how many */
function whoIsAt({ clientX, clientY }) {
  if (!spotPicked || Math.hypot(clientX - spotPicked[0], clientY - spotPicked[1]) > SAME_SPOT) {
    spotPicked = [clientX, clientY];
    pickedHere.clear();
  }
  const [x, y] = spotUnder({ clientX, clientY }),
    near = [],
    consider = (body, name, open, range = CLICK_RANGE) => {
      const at = seenAt(body),
        away = Math.hypot(at.x - x, at.y - y);
      if (away < range) near.push({ body, name, open, away });
    };
  for (const employee of program.staff)
    if (colony.isOut(employee.person))
      consider(employee.person, employee.name, () => showEmployee(employee));
  // Cats rest on the roof of the office. They have to be clicked more exactly there,
  // so that the rest of the roof still opens the office.
  const range = isOffice(x, y) ? SMALL_RANGE : CLICK_RANGE;
  for (const cat of colony.livingCats())
    if (!cat.held && !colony.isComingIn(cat))
      consider(cat, stories.nameOf(cat.id), () => viewCat(stories.lifeOf(cat.id)), range);
  for (const animal of colony.regularsAbout().filter(({ body }) => !colony.isComingIn(body)))
    consider(
      animal.body,
      animals.regularOf(animal.body)?.name ?? say.ANIMALS[animal.kind].name,
      () => viewAnimal(animal),
      range,
    );
  near.sort((a, b) => a.away - b.away);
  if (near.every(({ body }) => pickedHere.has(body))) pickedHere.clear();
  return { picked: near.find(({ body }) => !pickedHere.has(body)) ?? null, count: near.length };
}
let pointedAt = null; // whom a click would pick now
function showPointed() {
  const { picked, count } =
      pointer && !placing && !view.wasDragged() ? whoIsAt(pointer) : { picked: null, count: 0 },
    tag = $('pointed');
  pointedAt = picked?.body ?? null;
  tag.hidden = !picked;
  if (!picked) return;
  setText(tag, count > 1 ? `${picked.name} +${count - 1}` : picked.name);
  const { x, y } = seenAt(picked.body),
    scale = map.clientWidth / colony.mapWidth();
  tag.style.transform = `translate(${x * scale}px, ${(y + 24) * scale}px) translate(-50%, 0)`;
}
// The marks come after it, because one of them is the ring around whoever is pointed at.
whileDrawing.push(showPointed, showMarks, swellSigns);
function swellSigns() {
  // a style, so that the signs need not be made again for every frame
  if (!lessMotion.matches)
    for (const sign of $('marks').querySelectorAll('[data-swell]'))
      sign.style.scale = swellAt(performance.now() / 1000, sign.dataset.swell).toFixed(3);
}
// They go on at a pause, without the map being painted for them, and less often to save work.
setInterval(() => {
  if (asleep && !document.hidden) swellSigns();
}, 66);
map.addEventListener('pointermove', event => {
  pointer = event.pointerType === 'mouse' ? event : null;
});
map.addEventListener('pointerleave', () => (pointer = null));
// where on the map the pointer is, in map px
function spotUnder(event) {
  const box = map.getBoundingClientRect(),
    scale = colony.mapWidth() / box.width;
  return [(event.clientX - box.left) * scale, (event.clientY - box.top) * scale];
}
map.addEventListener('pointermove', event => {
  if (!placing?.trap) return;
  const spot = spotUnder(event),
    { spots, ground, stop } = say.STREET;
  $('placing').textContent = `${colony.canStandAt(spot) ? spots[spotFor(spot)] : ground} ${stop}.`;
});
map.addEventListener('click', event => {
  const [x, y] = spotUnder(event);
  if (view.wasDragged()) return;
  if (placing) return over || putDown(x, y);
  // everyone is where they were last drawn, so that this picks the one whose name is shown
  let picked = null;
  colony.drawBetween(Math.min(1, stepsOwed), () => ({ picked } = whoIsAt(event)));
  if (picked) {
    pickedHere.add(picked.body);
    return picked.open();
  }
  if (isOffice(x, y)) return openWindow('staff');
  const near = ([atX, atY]) => Math.hypot(atX - x, atY - y) < CLICK_RANGE;
  if (program.traps.places.some(({ spot }) => spot && near(spot))) return openWindow('traps');
  if (program.houses.some(({ spot }) => near(spot))) return openWindow('houses');
  if (bowlAt(x, y, CLICK_RANGE)) return openWindow('traps');
  let small = null,
    distance = SMALL_RANGE;
  for (const animal of colony.othersAbout()) {
    const at = spotOf(animal.body),
      away = Math.hypot(at.x - x, at.y - y);
    if (away < distance) [small, distance] = [animal, away];
  }
  if (small) return viewAnimal(small);
  // a neighbor stands at the front door, with the house behind them
  const resident = program.neighbors.residents.find(
    ({ neighbor }) => Math.abs(neighbor.x - x) < 45 && y > neighbor.y - 75 && y < neighbor.y + 15,
  );
  if (resident) {
    visited = resident;
    return openWindow('neighbors');
  }
  openWindow(null);
});

// ---------- the tray above the bar ----------
// It shows one command at a time, or whoever was clicked, side by side in sections.
const open = { name: null, tabs: {} }; // which window, and the tab last used in each
let visited = null, // the neighbor whose card is shown
  picked = null, // the plan whose card was clicked; a second click starts it
  asked = 0; // which applicant is shown
function openWindow(name, tab) {
  open.name = name;
  if (tab) open.tabs[name] = tab;
  $('window').hidden = !name || Boolean(placing);
  if (name !== 'plans') picked = null;
  $('content').scrollTop = $('content').scrollLeft = 0;
  for (const button of $('bar').querySelectorAll('[data-window]'))
    button.setAttribute('aria-pressed', String(button.dataset.window === name));
  if (name !== 'cats') colony.outlineOnMap(null);
  animals.watch((name === 'animal' && inspected?.regular) || null);
  showPanels();
}
// Tabs with something under each. The parts are functions that give the page text; the
// counts stand beside the names of those that have one.
function tabbed(name, parts, counts = {}) {
  const names = Object.keys(parts),
    now = names.includes(open.tabs[name]) ? open.tabs[name] : names[0];
  return markup`
    <div class="tabs" role="tablist">
      ${names
        .map(
          each =>
            markup`
        <button type="button" role="tab" data-tab="${each}" aria-selected="${each === now}">
          ${each}
          ${each in counts ? ` <em>${counts[each]}</em>` : ''}
        </button>
      `,
        )
        .join('')}
    </div>
    ${parts[now]()}
  `;
}
const windows = {
  plans: () => plansHtml(),
  you: () => yourTimeHtml(),
  staff: () => staffHtml(),
  food: () => foodHtml(),
  traps: () => trapsHtml() + bowlsHtml(),
  houses: () => housesHtml(),
  neighbors: () => neighborsHtml(),
  money: () => ledgerHtml() + loansHtml(),
  city: () => cityHtml(),
  cats: () => (viewed ? catHtml(viewed) : catsHtml()),
  animal: () => animalHtml(),
  news: () =>
    markup`
      <section class="wide">
        <h2>On the street</h2>
        <p class="known">${say.STREET.seed(seed)}</p>
        ${logHtml(stories.news)}
      </section>
    `,
};
function viewCat(life) {
  viewed = life;
  openWindow('cats');
  colony.outlineOnMap(life && !life.to ? life.cat : null);
}
// Opens the card of an animal on the map, or of a regular from the list.
function viewAnimal({ kind, body, regular = animals.regularOf(body) }) {
  inspected = { kind, body, regular };
  openWindow('animal');
}
// the animal on the map whose card is open, or null if it is not there
function bodyShown() {
  const { regular, body } = inspected;
  if (regular) return animals.bodyOf(regular);
  return colony.othersAbout().some(animal => animal.body === body) ? body : null;
}
function animalHtml() {
  const { kind, regular } = inspected,
    { name, brief } = say.ANIMALS[kind],
    body = bodyShown(),
    state = body
      ? say.ANIMAL_ACTIVITY[colony.animalActivity(body, kind)]
      : regular
        ? say.NOT_HERE
        : say.OUT_OF_SIGHT,
    rest = `<p class="state">${state}</p><p class="impressions">${brief}</p>`;
  if (!regular) return `<section class="text">${head(name, 'animals')}${rest}</section>`;
  return markup`
    <section class="text">
      <button type="button" data-animal="all">All animals</button>
      ${head(regular.name, 'animals')}
      <p>${escapeHtml(say.regularLooks(regular))} ${say.timesSeen(regular.days)}</p>
      ${rest}
    </section>
    <section class="story">
      <h3>${escapeHtml(regular.name)}'s story</h3>
      ${logHtml([...regular.story].reverse())}
    </section>
  `;
}
// the dogs and night visitors somebody has seen, those here now first
function animalsHtml() {
  const known = animals.known().map(regular => ({ regular, here: animals.bodyOf(regular) }));
  if (!known.length) return `<p>${say.NO_ANIMALS}</p>`;
  const rows = known
    .sort((a, b) => !!b.here - !!a.here || a.regular.name.localeCompare(b.regular.name))
    .map(
      ({ regular, here }) =>
        markup`
          <li>
            <button type="button" data-animal="${regular.id}">
              <b>${escapeHtml(regular.name)}</b>
              <small>${say.ANIMALS[regular.kind].name}${here ? ', here now' : ''}</small>
            </button>
          </li>
        `,
    );
  return `<ul class="cats many">${rows.join('')}</ul>`;
}

let pressed = null; // what the mouse button went down on, until its click arrives
addEventListener('pointerdown', ({ target }) => (pressed = target), true);
addEventListener('click', () => (pressed = null), true);
for (const end of ['pointerup', 'pointercancel'])
  // when no click follows
  addEventListener(end, () => setTimeout(() => (pressed = null)), true);
let shownContent = '',
  shownStaff = '';
// Changes the page only when there is something new, so that reading,
// scrolling, and clicking are not disturbed several times a second
function put(element, html, before) {
  // every portrait of a cat gets a new number each time it is made, which is no change
  const now = html.replace(/cat-head-\d+/g, 'cat-head');
  // a button replaced between press and release would never get its click
  if (now === before || pressed?.closest(`#${element.id}`)) return before;
  // the button in use keeps the keyboard's focus
  const used = element.contains(document.activeElement) ? document.activeElement : null,
    same =
      used &&
      Object.entries(used.dataset)
        .map(([key, value]) => `[data-${key}="${value}"]`)
        .join('');
  element.innerHTML = html;
  if (same) element.querySelector(same)?.focus({ preventScroll: true });
  return now;
}
const tie = (label, life) =>
  life
    ? markup`
      <p class="ties">
        ${label} <button type="button" data-cat="${Number(life.id)}">${escapeHtml(life.name)}</button>
      </p>
    `
    : '';

const conditionOf = cat =>
  colony.isThin(cat) ? 'thin' : colony.isOutOfEnergy(cat) ? 'hungry' : '';

// beside a cat's name: what is wrong with it as far as anyone knows, whether its coat is
// wet, which anyone can see, and what finished plans add: whether it trusts the staff, and, as
// dots, how much is known about it
const catMarks = life => {
  const { plans } = program,
    known = stories.knownFacts(life).length,
    all = life.facts.length;
  const trouble = say.troubleOf(life);
  return markup`
    ${trouble ? `<i class="plain" title="${say.cap(trouble.text)}">${trouble.symbol}</i>` : ''}
    ${colony.isWetCat(life.cat) ? `<i class="plain" title="${say.WET}">💧</i>` : ''}
    ${program.trustsStaff(life.cat) ? `<i class="plain" title="${say.VET.trusts}">${say.PLANS_TEXT.plans.vet.symbol}</i>` : ''}
    ${
      plans.has('records')
        ? markup`
      <i class="plain dots" title="${say.howMuchKnown(known, all)}">
        ${'●'.repeat(known)}
        ${'○'.repeat(all - known)}
      </i>
    `
        : ''
    }
  `;
};
// every cat, or those of one kind, so that nobody has to be opened to find the hungry ones
function catsHtml() {
  const lives = stories.allLives(),
    here = lives.filter(life => !life.to),
    kinds = {
      All: here,
      'Hungry or thin': here.filter(({ cat }) => conditionOf(cat)),
      'Hurt or sick': here.filter(say.troubleOf),
      Kittens: here.filter(({ cat }) => colony.isKitten(cat)),
      'Not neutered': here.filter(({ cat }) => !colony.isNeutered(cat) && !colony.isKitten(cat)),
      'No longer here': lives.filter(life => life.to),
    },
    parts = Object.fromEntries(
      Object.entries(kinds).map(([kind, some]) => [kind, () => listHtml(some)]),
    ),
    counts = Object.fromEntries(Object.entries(kinds).map(([kind, some]) => [kind, some.length]));
  parts.Adoption = adoptionHtml;
  counts.Adoption = program.homes.listed.length;
  parts['Other animals'] = animalsHtml;
  counts['Other animals'] = animals.known().length;
  return `<section class="wide">${tabbed('cats', parts, counts)}</section>`;
}
// the one the player follows first, then by name
function listHtml(lives) {
  const rows = [...lives]
    .sort(
      (a, b) => (b === stories.followed) - (a === stories.followed) || a.name.localeCompare(b.name),
    )
    .map(life => {
      const state = life.to ? '' : conditionOf(life.cat),
        note = life.to ? `until day ${life.to}` : state;
      return markup`
        <li class="${state}">
          <button type="button" data-cat="${Number(life.id)}">
            ${catFace(life)}
            <span>
              <b>${escapeHtml(life.name)}</b>
              ${stories.followed === life ? '<i>following</i>' : ''}
              ${life.to ? '' : catMarks(life)}
              <small>
                ${say.sexAndAge(colony.isFemale(life.cat), colony.isKitten(life.cat), colony.yearsOf(life.cat))}
                ${note ? `, <em>${note}</em>` : ''}
              </small>
            </span>
          </button>
        </li>
      `;
    });
  return rows.length ? `<ul class="cats many">${rows.join('')}</ul>` : `<p>${say.PANEL.noCats}</p>`;
}

// the cats that are up for adoption, with what is known of how they are with people
function adoptionHtml() {
  const { listed } = program.homes,
    rows = listed.map(cat => {
      const life = stories.lifeOf(cat.id),
        known = stories.knownFacts(life).includes('people');
      return markup`
        <li>
          <button type="button" data-cat="${Number(life.id)}">
            ${catFace(life)}
            <span>
              <b>${escapeHtml(life.name)}</b>
              <small>
                ${known ? say.describeFact('people', colony.characterOf(cat).people) : say.HOMES_TEXT.notKnown}
              </small>
            </span>
          </button>
        </li>
      `;
    });
  return markup`
    <div class="split">
      <div>
        ${rows.length ? `<ul class="cats many">${rows.join('')}</ul>` : `<p>${say.HOMES_TEXT.none}</p>`}
      </div>
      <div class="text">${head(say.HOMES_TEXT.title, 'adoption')}${adoptionChoice()}</div>
    </div>
  `;
}
function adoptionChoice() {
  const wait = program.adoptionWait(),
    count = program.homes.listed.length;
  return markup`
    ${wait ? `<p>${say.HOMES_TEXT.wait(wait)}</p>` : ''}
    ${choice(
      'adoption',
      'Hold an adoption day',
      `${taskTime('adoption')}, ${count ? `${plural(count, 'cat')} listed` : 'no cat listed yet'}`,
      !program.canPick('adoption'),
    )}
  `;
}

function catHtml(life) {
  const { cat } = life,
    gone = life.to !== null,
    condition = gone ? '' : conditionOf(cat),
    state = gone
      ? escapeHtml(life.ending)
      : `${say.ACTIVITY[colony.activityOf(cat)]}${condition ? `. Looks ${condition}` : ''}${colony.isWetCat(cat) ? `. 💧 ${say.WET}` : ''}`,
    known = stories.knownFacts(life);
  let ties = '',
    acts = '';
  if (!gone) {
    const rival = colony.rivalOf(cat),
      friend = colony
        .friendIds(cat)
        .map(stories.lifeOf)
        .find(other => other && !other.to),
      { homes } = program,
      listed = homes.isListed(cat),
      refused = !listed && homes.refusal(cat);
    // who a cat gets on with is part of what there is to find out
    if (known.includes('company')) ties += tie('Often with', friend);
    if (known.includes('temper'))
      ties += tie('Has been losing to', rival && stories.lifeOf(rival.id));
    acts = markup`
      <section class="acts">
        <button id="follow" type="button" class="tile" aria-pressed="${stories.followed === life}">
          ${icon('watch')}
          <b>${stories.followed === life ? 'Stop following' : 'Follow'}</b>
        </button>
        ${tile(
          listed ? 'unlist' : 'list',
          'homes',
          listed ? 'Take off the adoption list' : 'Put up for adoption',
          refused
            ? say.HOMES_TEXT.refused[refused]
            : `${homes.listed.length} of ${HOMES.most} listed`,
          refused,
          `data-life="${Number(life.id)}"`,
        )}
        ${program.plans.has('vet') || say.troubleOf(life) || program.vetTripOf(cat) ? vetChoices(life) : ''}
      </section>
    `;
  }
  const traits = stories.impressions(life).map(text => `<li>${escapeHtml(text)}</li>`);
  if (!gone)
    while (traits.length < life.facts.length)
      traits.push(`<li class="unknown" title="${say.UNKNOWN}">?</li>`);
  return markup`
    <section class="text">
      <button id="back" type="button">All cats</button>
      <div class="who">
        ${catFace(life)}
        <div><h2>${escapeHtml(life.name)}</h2><p>${escapeHtml(looksOf(life))}</p></div>
      </div>
      <p class="state">${state}</p>
      ${life.wound && !gone ? `<p class="state">${say.woundFound(life.wound)}</p>` : ''}
      ${life.flu && !gone ? `<p class="state">${say.fluFound(life.flu)} ${help('vet')}</p>` : ''}
    </section>
    <section class="text">
      ${head('What you know', 'cats', 'h3')}
      <ul class="traits">${traits.join('')}</ul>
      ${ties}
    </section>
    <section class="story">
      <h3>${escapeHtml(life.name)}'s story</h3>
      ${logHtml([...life.story].reverse())}
    </section>
    ${acts}
  `;
}

// Buttons to send a cat to the vet, or to call that off.
function vetChoices(life) {
  const { cat } = life,
    who = `data-life="${Number(life.id)}"`,
    waiting = program.vetTripOf(cat);
  if (waiting) {
    const refused = program.vetRefusal(cat, waiting);
    return tile(
      'vet',
      'vet',
      say.VET.callOff,
      refused ? say.VET.refused[refused] : say.VET.waiting,
      false,
      who,
    );
  }
  // neutering by hand needs the partner; healing only costs more without one
  return (colony.isNeutered(cat) || !program.plans.has('vet') ? ['treat'] : ['treat', 'neuter'])
    .map(trip => {
      const refused = program.vetRefusal(cat, trip);
      return tile(
        'vet',
        'vet',
        say.VET.send[trip],
        `${trip === 'treat' ? say.VET.heals(say.troubleOf(life)?.text) : say.VET.noKittens}, ${
          refused && refused !== 'money'
            ? say.VET.refused[refused]
            : `${say.VET.away[trip]}, ${dollars(program.tripPrice(trip))}`
        }`,
        refused,
        `${who} data-trip="${trip}"`,
      );
    })
    .join('');
}

// ---------- plans ----------
function planCard(id) {
  const { plans, money } = program,
    { symbol, name, does } = say.PLANS_TEXT.plans[id],
    refused = plans.refusal(id, money),
    waits = plans.isPaid(id) && !refused, // begun, and can be taken up again
    price = plans.price(id),
    days = say.PLANS_TEXT.left(plans.daysLeft(id, id === plans.current ? program.planners : 1)),
    look = ['done', 'current', 'soon'].includes(refused) ? refused : 'open',
    // a finished plan for things that can be bought leads to them
    sells = refused === 'done' && id === 'houses',
    cost =
      refused === 'soon'
        ? say.PLANS_TEXT.soon
        : refused === 'done'
          ? '✓'
          : `${days}${price ? `<br>${dollars(price)}` : ''}`,
    bar =
      refused === 'current' || waits
        ? `<span class="fill"><i style="width:${(plans.progress(id) * 100).toFixed(1)}%"></i></span>`
        : '',
    act = sells
      ? buyHouseButton()
      : picked === id && !refused
        ? markup`
          <button class="go" type="button" data-do="startPlan" data-id="${id}">
            ${price ? `${say.PLANS_TEXT.start} · ${dollars(price)}` : say.PLANS_TEXT.goOn}
          </button>
        `
        : '';
  return markup`
    <div class="plan ${look}${picked === id ? ' picked' : ''}">
      <button type="button" ${sells ? 'data-open="houses"' : `data-plan="${id}"`} ${refused && !sells ? 'disabled' : ''} aria-pressed="${picked === id}">
        <i aria-hidden="true">${symbol}</i>
        <span><b>${escapeHtml(name)}</b>${escapeHtml(does)}${bar}</span>
        ${act ? '' : `<small class="${refused === 'money' ? 'short' : ''}">${cost}</small>`}
      </button>
      ${act}
    </div>
  `;
}
function plansHtml() {
  const { plans, task } = program,
    helping = task?.kind === 'help' || (!task && program.waiting === 'help'),
    count = program.planners,
    face = (action, name, look, on, disabled = '') =>
      markup`
        <button type="button" data-do="${action}" aria-pressed="${on}" ${disabled}>
          ${look}
          <small>${escapeHtml(name)}</small>
        </button>
      `,
    help = plans.current
      ? markup`
        <p>${say.PLANS_TEXT.who}</p>
        <div class="planners">
          ${face(
            helping ? 'stop' : 'help',
            say.PLANS_TEXT.you,
            icon('you'),
            helping,
            helping || program.canPick('help') ? '' : 'disabled',
          )}
          ${program.staff
            .map((employee, i) =>
              face(
                'planner',
                employee.name,
                faceOf(employee.look),
                employee.jobs.includes('plan'),
                `data-employee="${i}"`,
              ),
            )
            .join('')}
        </div>
        <p class="${count ? '' : 'short'}">
          ${
            count
              ? `<b>${say.PLANS_TEXT.speed(planSpeed(count))}</b> ${count > 1 ? say.PLANS_TEXT.lessEach : ''}`
              : say.PLANS_TEXT.nobody
          }
        </p>
      `
      : plans.anyLeft()
        ? `<p>${say.PLANS_TEXT.choose}</p>`
        : '',
    rows = BRANCHES.map(({ id, steps }) => {
      const later = say.PLANS_TEXT.later[id],
        cards = steps.map(step => `${planCard(step)}<hr class="${plans.has(step) ? 'on' : ''}">`);
      return markup`
        <div class="branch" data-branch="${id}">
          <h3>${say.PLANS_TEXT.branches[id]}</h3>
          ${cards.join('')}
          <div class="plan later" title="${escapeHtml(later.name)}">
            <i aria-hidden="true">${later.symbol}</i>
            <small>${say.PLANS_TEXT.year2}</small>
          </div>
        </div>
      `;
    });
  return markup`
    <section class="tree">${rows.join('')}</section>
    <section class="plansSide">${head(say.PLANS_TEXT.title, 'plans')}${help}</section>
  `;
}
// Buys another cat house; it is paid for once it stands on the map.
const buyHouseButton = () => {
  const refused = program.houseRefusal();
  return markup`
    <button class="go" type="button" data-do="buyHouse" ${refused ? 'disabled' : ''}>
      ${refused ? say.HOUSES.refused[refused] : say.HOUSES.buy(dollars(EFFECTS.housePrice))}
    </button>
  `;
};
// The button in the bar: a ring that fills around the symbol of the plan under
// way, and a wiggle now and then while there is none.
function showPlanButton() {
  const { plans } = program,
    { current } = plans,
    button = $('plansButton');
  // it asks for a plan, or for someone to work on the one under way
  button.classList.toggle('free', current ? !program.planners : plans.anyLeft());
  button.classList.toggle('helped', program.task?.kind === 'help');
  button.style.setProperty(
    '--share',
    `${((current ? plans.progress(current) : plans.anyLeft() ? 0 : 1) * 100).toFixed(1)}%`,
  );
  setText(
    $('planSymbol'),
    current ? say.PLANS_TEXT.plans[current].symbol : plans.anyLeft() ? '+' : '✓',
  );
}

// ---------- the program: what to do next ----------
const dollars = amount => `$${Math.floor(amount).toLocaleString('en-US')}`;
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
function choice(action, label, cost, disabled, data = '') {
  return markup`
    <button type="button" data-do="${action}" ${data} ${disabled ? 'disabled' : ''}>
      ${escapeHtml(label)} <small>${escapeHtml(cost)}</small>
    </button>
  `;
}
// The same as a square with a picture, for what is chosen often.
const tile = (action, picture, label, cost, disabled, data = '') =>
  markup`
    <button type="button" class="tile" data-do="${action}" ${data} ${disabled ? 'disabled' : ''}>
      ${icon(picture)}
      <b>${escapeHtml(label)}</b>
      <small>${escapeHtml(cost)}</small>
    </button>
  `;
// Buttons that lower and raise a number, with the number between them.
const stepper = (action, label, value, who = '') =>
  markup`
    <p class="stepper">
      <span>${escapeHtml(label)}</span>
      <button type="button" data-do="${action}" data-by="-1" ${who} aria-label="${escapeHtml(label)}: less">
        −
      </button>
      <b>${escapeHtml(value)}</b>
      <button type="button" data-do="${action}" data-by="1" ${who} aria-label="${escapeHtml(label)}: more">
        +
      </button>
    </p>
  `;
// A heading, with a ? that opens the guide at its subject.
const help = subject =>
  `<button type="button" class="help" data-guide="${subject}" aria-label="About this">?</button>`;
const head = (title, subject, tag = 'h2') =>
  `<${tag}>${escapeHtml(title)} ${help(subject)}</${tag}>`;
const pounds = ounces => `${(ounces / 16).toFixed(1)} lb`;

// ---------- the office: staff and applicants ----------
// What the interviews showed, as the striped part of each line that the truth is in. A ? wanders
// through it, because nobody knows where in it the truth is. The line below says what the stripes
// mean, and what is known about a trait while the mouse is on it.
// When the part is too short to wander in, a plain dot takes its place.
const SURE = 14; // percent of the line, about as wide as the dot
const WANDER = 0.06; // seconds for each percent of the line, so that every ? is equally fast; a guess
function knownHtml({ known, claim }) {
  const rows = say.TRAITS.map(trait => {
    const [left, right] = say.TRAIT_ENDS[trait],
      middle = trait === 'food' ? ' middle' : ''; // the amount you ask for
    if (!known)
      return markup`
        <div class="trait">
          <span>${left}</span>
          <i class="range${middle} unknown"><b>?</b></i>
          <span>${right}</span>
        </div>
      `;
    const [low, high] = SCALES[trait],
      better = trait === 'overlooks', // the low end is on the right
      [from, to] = known[trait]
        .map(value => (100 * (value - low)) / (high - low))
        .map(share => Math.min(100, Math.max(0, better ? 100 - share : share)))
        .sort((a, b) => a - b),
      sentence = escapeHtml(say.describeTrait(trait, known[trait])),
      place = `left:${from.toFixed(0)}%;right:${(100 - to).toFixed(0)}%`,
      wander = `animation-duration:${((to - from) * WANDER).toFixed(2)}s`;
    return markup`
      <div class="trait" data-means="${sentence}">
        <span>${left}</span>
        <i class="range${middle}" role="img" aria-label="${sentence}">
          <u style="${place}"${to - from < SURE ? ' class="sure"></u>' : `><b style="${wander}">?</b></u>`}</i>
            <span>${right}</span>
          </div>
    `;
  });
  return markup`
    <p class="claim">${say.CLAIMS[claim]}</p>
    <div class="ranges">${rows.join('')}</div>
    ${known ? `<p class="means" data-key="${say.PANEL.stripes}">${say.PANEL.stripes}</p>` : ''}
  `;
}
$('content').addEventListener('mouseover', ({ target }) => {
  const line = $('content').querySelector('.means');
  if (line) line.textContent = target.closest('.trait')?.dataset.means ?? line.dataset.key;
});

function applicantHtml(applicant, i) {
  const who = `data-applicant="${i}"`,
    { name, age, known } = applicant;
  return markup`
    <section class="person text">
      <h3>${escapeHtml(name)}, ${age}</h3>
      ${knownHtml(applicant)}
    </section>
    <section class="buttons">
      ${choice(
        'interview',
        known ? 'Interview again' : 'Interview',
        taskTime('interview'),
        !program.canPick('interview'),
        who,
      )}
      ${choice(
        'hire',
        `Hire ${name}`,
        dollars(RULES.hireCost),
        program.loans.collectors || program.money < RULES.hireCost,
        who,
      )}
      ${choice('dismiss', 'Turn down', 'free', false, who)}
    </section>
  `;
}

// what someone's work has shown
const shownHtml = ({ history }) =>
  history.length
    ? markup`
      <h4>${say.PANEL.soFar}</h4>
      ${say.PANEL.shown(history)
        .map(text => `<p>${text}</p>`)
        .join('')}
    `
    : '';
// what they did lately
function historyHtml({ history }) {
  if (!history.length) return '';
  const days = history
    .slice(-3)
    .reverse()
    .map(
      workDay =>
        markup`
          <li>
            <span>${workDay.day === colony.today() ? say.PANEL.today : `Day ${workDay.day}`}</span>
            ${say.PANEL.workDay(workDay)}
          </li>
        `,
    );
  return `<h4>${say.PANEL.lastDays}</h4><ol class="log">${days.join('')}</ol>`;
}
// Cards that can be dragged into any order and between the two lists. The buttons
// do the same for the keyboard.
function jobsHtml({ jobs }, who) {
  const button = (action, job, sign, what) =>
      markup`
        <button type="button" data-do="${action}" data-job="${job}" ${who} aria-label="${say.PANEL.jobs[job]}: ${what}">
          ${sign}
        </button>
      `,
    card = (job, rank) =>
      markup`
        <li data-card="${job}">
          <i aria-hidden="true"></i>
          <b></b>
          <span>${say.PANEL.jobs[job]}</span>
          ${rank < 0 ? button('addJob', job, '+', 'start') : `${rank ? button('raise', job, '↑', 'more important') : ''}${button('dropJob', job, '×', 'stop')}`}
        </li>
      `,
    others = JOBS.filter(job => !jobs.includes(job));
  return markup`
    <div class="split">
      <div>
        ${head(say.PANEL.jobsTitle, 'jobs', 'h4')}
        <ol class="jobs" id="jobs" data-empty="${say.PANEL.noJobs}">${jobs.map(card).join('')}</ol>
      </div>
      <div>
        <h4>${say.PANEL.notJobs}</h4>
        <ol class="jobs off" data-empty="${say.PANEL.allJobs}">
          ${others.map(job => card(job, -1)).join('')}
        </ol>
      </div>
    </div>
  `;
}
// The card being dragged. It stays in the list as a gap, moving to where it would
// land, and a copy of it follows the pointer.
let held = null;
function dropCard(keep) {
  if (!held) return;
  const { copy, employee } = held;
  held = null;
  copy?.remove();
  if (copy && keep)
    program.setJobs(
      employee,
      [...$('jobs').children].map(card => card.dataset.card),
    );
  shownContent = ''; // the page may not match what was last written to it
  pressed = null; // the press ends here, so the list can be rebuilt at once
  showPanels();
}
$('content').addEventListener('pointerdown', event => {
  const card = event.target.closest('[data-card]');
  if (!card || event.button || event.target.closest('button') || over) return;
  event.preventDefault(); // no text is selected
  const box = card.getBoundingClientRect();
  held = { card, employee: chosen, dx: event.clientX - box.left, dy: event.clientY - box.top };
});
addEventListener('pointermove', event => {
  if (!held) return;
  const { card, dx, dy } = held;
  if (!held.copy) {
    held.copy = card.cloneNode(true);
    held.copy.className = 'lifted';
    held.copy.style.width = `${card.offsetWidth}px`;
    document.body.append(held.copy);
    card.classList.add('gap');
  }
  held.copy.style.transform = `translate(${event.clientX - dx}px, ${event.clientY - dy}px)`;
  const lists = [...document.querySelectorAll('.jobs')],
    middle = event.clientY - dy + card.offsetHeight / 2,
    // the two lists are side by side
    across = event.clientX - dx + card.offsetWidth / 2,
    list = across < lists[1].getBoundingClientRect().left ? lists[0] : lists[1],
    next = [...list.children].find(other => {
      const { top, height } = other.getBoundingClientRect();
      return other !== card && middle < top + height / 2;
    });
  if (card.parentElement !== list || card.nextElementSibling !== (next ?? null))
    list.insertBefore(card, next ?? null);
});
addEventListener('pointerup', () => dropCard(true));
addEventListener('pointercancel', () => dropCard(false));
// a row of the seven days, with the day off pressed and today underlined
const daysHtml = ({ dayOff }, who) =>
  markup`
    <h4>${say.PANEL.dayOff}</h4>
    <div class="days">
      ${say.PANEL.weekdays
        .map(
          (name, day) =>
            markup`
        <button type="button" data-do="dayOff" data-day="${day}" ${who} aria-label="${name}" aria-pressed="${day === dayOff}"${day === program.weekday ? ' aria-current="date"' : ''}>
          ${name.slice(0, 2)}
        </button>
      `,
        )
        .join('')}
    </div>
  `;
const hoursHtml = ({ from, hours, raise }, who) =>
  markup`
    ${head(say.PANEL.workHours, 'pay', 'h4')}
    ${stepper('from', 'Starts at', say.clock(from), who)}
    ${stepper('hours', `Works until ${say.clock((from + hours) % 24)}`, plural(hours, 'hour'), who)}
    <p><b>${dollars(wageFor(from, hours, raise))}</b> a day</p>
  `;
function employeeHtml(employee) {
  const i = program.staff.indexOf(employee),
    who = `data-employee="${i}"`,
    { name, age, came, sick, startsDay } = employee;
  return markup`
    <section class="text" data-person="${i}">
      <div class="name">
        ${faceOf(employee.look)}
        <div><h2>${escapeHtml(name)}, ${age}</h2><p data-doing></p></div>
      </div>
      <p>${say.PANEL.record(came, sick, startsDay)}</p>
      ${choice('letGo', `Let ${name} go`, 'free', false, who)}
    </section>
    <section class="person">${jobsHtml(employee, who)}</section>
    <section class="person hours">${hoursHtml(employee, who)}${daysHtml(employee, who)}</section>
    <section class="person text">
      ${tabbed('staff', {
        Work: () => shownHtml(employee) + historyHtml(employee) || `<p>${say.PANEL.noWorkYet}</p>`,
        About: () => knownHtml(employee),
      })}
    </section>
  `;
}
const doingOf = employee => {
  const cat = employee.doing?.cat;
  return say.staffDoing(employee, program.attendance(employee), cat && stories.nameOf(cat.id));
};
// someone's card if one was picked, or else those who would like to work here
function staffHtml() {
  const { staff, applicants } = program;
  if (staff.includes(chosen)) return employeeHtml(chosen);
  const shown = Math.min(asked, applicants.length - 1),
    faces = applicants
      .map(
        ({ name, look }, i) =>
          markup`
            <button type="button" data-ask="${i}" aria-pressed="${i === shown}">
              ${faceOf(look)}
              ${escapeHtml(name)}
            </button>
          `,
      )
      .join(''),
    ad = markup`
      ${choice(
        'ad',
        say.PANEL.ad,
        dollars(RULES.adPrice),
        program.loans.collectors || program.money < RULES.adPrice,
      )}
      ${program.answering ? `<p>${say.PANEL.answering(program.answering)}</p>` : ''}
    `;
  return markup`
    <section class="text">
      ${head('Would like to work here', 'staff')}
      ${program.needsApproval ? `<p>${say.PANEL.approval(program.approvalUntil)}</p>` : ''}
      ${
        applicants.length
          ? markup`
        ${ad}
        <div class="faces${applicants.length > 3 ? ' crowd' : ''}">${faces}</div>
        </section>
        ${applicantHtml(applicants[shown], shown)}
      `
          : `<p>${say.PANEL.noApplicants}</p>${ad}</section>`
      }
  `;
}

// ---------- the program: your time, food, money, and the city ----------
function foodHtml() {
  const { stock, ordered, portion, foodYesterday } = program,
    order = bags =>
      choice(
        'order',
        `Order ${plural(bags, 'bag')}`,
        dollars(bags * RULES.bagPrice),
        program.money < bags * RULES.bagPrice,
        `data-bags="${bags}"`,
      );
  const yesterday = foodYesterday?.out && [
    [say.PANEL.foodOut, pounds(foodYesterday.out)],
    [say.PANEL.foodStolen, pounds(foodYesterday.stolen)],
    [say.PANEL.foodCats, foodYesterday.cats],
  ];
  return markup`
    <section class="text">
      ${head('Food', 'food')}
      <p><b>${pounds(stock)}</b> in the storeroom</p>
      ${ordered ? `<p>${plural(ordered, 'bag')} coming tomorrow</p>` : ''}
    </section>
    <section class="buttons">${order(1)}${order(5)}</section>
    <section class="text">${stepper('portion', 'For each cat, a day', `${portion} oz`)}</section>
    ${
      yesterday
        ? markup`
      <section class="sums">
        <h2>Yesterday</h2>
        <ul class="ledger">
          ${yesterday.map(([label, value]) => `<li><span>${label}</span><b>${value}</b></li>`).join('')}
        </ul>
      </section>
    `
        : ''
    }
  `;
}

function bowlsHtml() {
  const wait = program.bowlWait();
  const note = program.bowlMove ? say.STREET.bowlWaiting : wait ? say.STREET.bowlWait(wait) : '';
  return markup`
    <section class="buttons">
      ${head('Bowls', 'bowls')}
      <p class="known">${say.STREET.bowlsFor(colony.bowlCount(), colony.catsCounted())}</p>
      ${choice('buyBowl', say.STREET.buyBowl, dollars(RULES.bowlPrice), !program.canBuyBowl)}
      ${choice('bowl', program.bowlMove ? 'Choose again' : 'Move a bowl', 'free', wait > 0)}
      ${note && `<p class="known">${note}</p>`}
    </section>
  `;
}
function housesHtml() {
  const rows = program.houses.map(
    ({ id, spot }, i) =>
      markup`
        <li>
          <p><b>${say.HOUSES.one} ${id}.</b> ${say.HOUSES.inside(colony.catsInHouse(spot))}.</p>
          ${choice('house', 'Move it', 'free', false, `data-house="${i}"`)}
        </li>
      `,
  );
  return markup`
    <section class="text">
      ${head(say.HOUSES.title, 'houses')}
      <ul class="gives">
        ${say.HOUSES.gives.map(([symbol, text]) => `<li><i aria-hidden="true">${symbol}</i>${text}</li>`).join('')}
      </ul>
      ${buyHouseButton()}
    </section>
    ${rows.length ? `<section><ul class="places">${rows.join('')}</ul></section>` : ''}
  `;
}
function trapsHtml() {
  const rows = program.traps.places
    .map((trap, i) => {
      const { id, spot, open } = trap,
        which = `data-trap="${i}"`;
      return markup`
        <li>
          <p>
            <b>Trap ${id}.</b> ${spot ? `${escapeHtml(say.STREET.trapSign(program.trapState(trap)))}` : 'In the storeroom'}
          </p>
          ${choice('place', spot ? 'Move it' : 'Place it on the map', '', open, which)}
          ${spot ? choice('store', 'Take it in', '', open, which) : ''}
        </li>
      `;
    })
    .join('');
  return markup`
    <section class="traps">
      ${head('Traps', 'traps')}
      <p class="known">${say.STREET.neutered(program.neutered, program.tripPrice('neuter'))}</p>
      ${choice('buyTrap', say.STREET.buyTrap, dollars(TRAPS.price), !program.canBuyTrap)}
      ${rows && `<ul class="places traps">${rows}</ul>`}
    </section>
  `;
}
const moodOf = resident =>
  program.neighbors.isClose(resident)
    ? say.STREET.close
    : program.neighbors.isAnnoyed(resident)
      ? say.STREET.annoyed
      : say.STREET.isCalm;
function neighborsHtml() {
  const { residents, isAnnoyed } = program.neighbors;
  if (visited) {
    const { name, look, reason, talkedDay } = visited;
    const told = [
      reason && `<p class="known">${say.STREET.said(talkedDay)}</p><p>${say.THEY_SAY[reason]}</p>`,
      reason && say.HELPS_SHORT[reason] && `<p class="known">${say.HELPS_SHORT[reason]}</p>`,
      !reason && isAnnoyed(visited) && `<p>${say.STREET.notAsked}</p>`,
      visited.yardUntil >= colony.today() &&
        `<p class="known">${say.STREET.yard(visited.yardUntil)}</p>`,
    ]
      .filter(Boolean)
      .join('');
    return markup`
      <section class="text neighbor">
        <button type="button" data-home="all">All neighbors</button>
        <div class="name">
          ${faceOf(look)}
          <div>${head(name, 'neighbors')}<p>${moodOf(visited)}</p></div>
        </div>
      </section>
      ${told && `<section class="text">${told}</section>`}
      <section class="acts">
        ${tile(
          'talk',
          'talk',
          `Talk with ${name}`,
          taskTime('talk'),
          !program.canPick('talk'),
          `data-resident="${residents.indexOf(visited)}"`,
        )}
      </section>
    `;
  }
  const rows = [...residents]
    .sort((a, b) => isAnnoyed(b) - isAnnoyed(a))
    .map(
      resident =>
        markup`
          <li>
            <button type="button" data-home="${residents.indexOf(resident)}">
              ${faceOf(resident.look)}
              <b>${escapeHtml(resident.name)}</b>
              <small>${moodOf(resident)}</small>
            </button>
          </li>
        `,
    );
  return `<section>${head('Neighbors', 'neighbors')}<ul class="cats homes">${rows.join('')}</ul></section>`;
}

function loansHtml() {
  const { open, refusal, collectors } = program.loans,
    owing = open
      .map(
        (loan, i) =>
          markup`
            <p>
              <b>${escapeHtml(say.cap(say.LENDER_NAMES[loan.lender]))}</b>
              <br>
              ${say.LOANS.status(loan)}
            </p>
            ${loan.coming ? '' : choice('repay', 'Pay back now', dollars(Math.ceil(loan.owed)), program.money < loan.owed, `data-loan="${i}"`)}
          `,
      )
      .join(''),
    offers = Object.entries(LENDERS)
      .map(([id, lender]) => {
        const refused = refusal(id, colony.today(), program.confidence);
        return markup`
          <li>
            <h3>${escapeHtml(say.cap(say.LENDER_NAMES[id]))}</h3>
            <p class="known">
              ${refused ? say.LOANS.refused[refused](lender) : say.LOANS.terms(lender)}
            </p>
            ${
              refused
                ? ''
                : lender.amounts
                    .map(amount =>
                      choice(
                        'borrow',
                        dollars(amount),
                        `owe ${dollars(toPayBack(id, amount))}`,
                        false,
                        `data-lender="${id}" data-amount="${amount}"`,
                      ),
                    )
                    .join('')
            }
          </li>
        `;
      })
      .join('');
  return markup`
    ${
      collectors
        ? markup`
      <section class="text alarm">
        ${head('Collectors', 'loans')}
        <p>${say.LOANS.collectors(collectors.owed, collectors.until)}</p>
      </section>
    `
        : ''
    }
    ${owing ? `<section class="text"><h2>Loans</h2>${owing}</section>` : ''}
    <section>${head(say.LOANS.title, 'loans')}<ul class="lenders">${offers}</ul></section>
  `;
}

// How long a task takes, and when it can begin if that is not now.
function taskTime(kind) {
  const { yourDay } = program,
    hours = program.hoursLeft(kind),
    isBegun = yourDay.done(kind) > 0,
    length = say.PANEL.hours(hours) + (isBegun ? ` ${say.PANEL.left}` : '');
  if (yourDay.canBegin(kind)) return length;
  // what can wait for the morning begins with the player's day
  const { hour, tomorrow } = yourDay.canWait(kind)
    ? { hour: yourDay.begins, tomorrow: false }
    : yourDay.next(kind);
  return `${length}, ${say.PANEL.from(hour, tomorrow)}`;
}
// Adds until when each short task would last. That changes with the clock, and building the
// window again for it would undo what the mouse is pointing at.
function showTaskEnds() {
  for (const button of $('content').querySelectorAll('[data-do]')) {
    const kind = button.dataset.do;
    if (!(kind in TASK_HOURS) || isLong(kind) || !program.yourDay.canBegin(kind)) continue;
    const cost = button.querySelector('small:not(.tip)'),
      ends = (colony.hourNow() + program.hoursLeft(kind)) % 24;
    if (!button.disabled)
      setText(
        cost,
        `${say.PANEL.hours(program.hoursLeft(kind))}, ${say.PANEL.until(ends).replace(/ (am|pm)/, '\u00a0$1')}`,
      );
  }
}
// The button for one of the player's tasks. A long task that was put down shows how far it got.
function taskTile(kind, picture, label, more = '') {
  const done = program.yourDay.done(kind),
    isDoing = program.task?.kind === kind,
    share = (done / (done + program.hoursLeft(kind) * colony.STEPS_PER_HOUR)) * 100,
    isFading = !isDoing && program.yourDay.isFading(kind);
  return markup`
    <button type="button" class="tile${isFading ? ' fading' : ''}" data-do="${kind}" ${program.canPick(kind) ? '' : 'disabled'}>
      ${icon(picture)}
      <b>${escapeHtml(label)}</b>
      <small>${escapeHtml(taskTime(kind) + more).replace(/ (am|pm)/g, '&nbsp;$1')}</small>
      ${done && !isDoing ? `<span class="fill"><i style="width:${share.toFixed(0)}%"></i></span>` : ''}
      ${isFading ? `<small>${say.PANEL.fading}</small>` : ''}
    </button>
  `;
}
function yourTimeHtml() {
  const { task, waiting, yourDay } = program,
    raised = program.fundraiserIsSoon ? RULES.fundraiser / 2 : RULES.fundraiser,
    traps = program.traps.places,
    trapOut = traps.some(({ spot }) => spot),
    { listed } = program.homes,
    busy = task?.kind ?? waiting;
  const now = busy
    ? markup`
      <section class="buttons">
        <h2>
          ${escapeHtml(say.PANEL.doing[busy](task?.applicant?.name ?? task?.resident?.name))}
        </h2>
        <p>
          ${
            task
              ? `${say.PANEL.hours(program.hoursLeft(busy))} ${say.PANEL.left}`
              : say.cap(say.PANEL.from(yourDay.begins, false))
          }
        </p>
        ${choice(
          'stop',
          task ? 'Stop' : say.PANEL.callOff,
          !task || busy === 'help' || busy === 'watch'
            ? say.PANEL.stop.keeps
            : say.PANEL.stop[isLong(busy) ? 'fades' : 'loses'],
          false,
        )}
      </section>
    `
    : '';
  const tiles = [
    program.stock < 1
      ? tile('feed', 'food', 'Fill the bowls', taskTime('feed'), true)
      : taskTile('feed', 'food', 'Fill the bowls'),
    taskTile('watch', 'watch', 'Check on cats'),
    trapOut
      ? taskTile('trap', 'traps', 'Trap cats')
      : tile('trap', 'traps', 'Trap cats', say.STREET.noTrapsOut(traps.length), true),
    taskTile('fundraiser', 'money', 'Run a fundraiser', `, +${dollars(raised)}`),
  ];
  if (program.plans.current) tiles.push(taskTile('help', 'help', 'Work on the plan'));
  if (program.meetingAgreed && task?.kind !== 'meeting')
    tiles.unshift(taskTile('meeting', 'talk', say.YEAR_EVENTS.meeting));
  if (program.visitDay === colony.today())
    tiles.unshift(taskTile('inspector', 'city', 'Show the inspector round'));
  if ((listed.length && !program.adoptionWait()) || yourDay.done('adoption'))
    tiles.push(
      taskTile(
        'adoption',
        'homes',
        'Hold an adoption day',
        `, ${plural(listed.length, 'cat')} listed`,
      ),
    );
  return markup`
    ${now}
    <section>
      ${head(task ? 'Your time after this' : yourDay.isOn() ? say.PANEL.idle : say.PANEL.off(yourDay.begins), 'day')}
      ${visitHtml()}
      ${eventsHtml()}
      <div class="tiles">${tiles.join('')}</div>
    </section>
  `;
}
// What the player has heard of and is not over yet.
function eventsHtml() {
  const lines = program.events
    .filter(({ over, choice, ends }) => !over && choice && colony.today() <= ends)
    .map(say.YEAR_EVENTS.now)
    .filter(Boolean)
    .map(text => `<p><b>${escapeHtml(text)}</b></p>`);
  return lines.length
    ? markup`
    <div class="coming">
    ${lines.join('')}
    ${program.boxesLeft ? choice('box', say.YEAR_EVENTS.box(program.boxesLeft), 'free', false) : ''}
    </div>
  `
    : '';
}
const visitHtml = () =>
  program.visitDay > colony.today()
    ? `<p>${say.PROGRAM.inspectorComing(program.visitDay).short}</p>`
    : '';
// Asking takes no time, so it is with what the city thinks and not with your day.
const councilHtml = () =>
  program.askedCouncil
    ? ''
    : markup`
      <section class="buttons">
        ${choice(
          'council',
          `Ask the city for ${dollars(RULES.councilMoney)}`,
          `${say.signed(RULES.councilPrice)} confidence`,
          Boolean(program.warning),
        )}
        <p class="known">${program.warning ? say.LAST_WARNING.noMoney : say.PANEL.strings(RULES.councilStrings)}</p>
      </section>
    `;
function ledgerHtml() {
  const { food, wages, clinic, donations, loans, other } = program.yesterday,
    money = [
      ['Donations', donations],
      ['Grants, fundraisers, hiring, and plans', other],
      ['Loans', loans],
      ['Wages', -wages],
      ['Food', -food],
      ['The clinic', -clinic],
    ].filter(([, amount]) => Math.round(amount));
  return markup`
    <section class="sums">
      <h2>Money yesterday</h2>
      ${
        money.length
          ? markup`
        <ul class="ledger">
          ${money.map(([label, amount]) => `<li><span>${label}</span><b>${amount < 0 ? '−' : '+'}${dollars(Math.abs(amount) + 0.5)}</b></li>`).join('')}
        </ul>
      `
          : `<p>${say.PANEL.noMoneyYet}</p>`
      }
    </section>
  `;
}
// How far the player is with what the last warning asks for.
function warningHtml() {
  const { warning } = program;
  if (!warning) return '';
  const { need, fed, until, firstDay } = warning,
    now = program.streetNow(),
    words = say.LAST_WARNING,
    mark = (done, text) => `<li class="${done ? 'done' : 'open'}">${text}</li>`,
    days = Array.from({ length: until - firstDay + 1 }, (_, i) =>
      i < fed.length ? `<i class="${fed[i] ? 'done' : 'missed'}"></i>` : '<i></i>',
    ),
    fedDays = fed.filter(Boolean).length,
    quiet = now.today - now.lastComplaint,
    marks = {
      food: () => [
        mark(fedDays >= WARNING.fedDays, words.fed(fedDays, WARNING.fedDays)),
        mark(!now.manyThin, words.thin(now.manyThin)),
      ],
      neighbors: () => [
        mark(!now.close, words.close(now.close)),
        mark(quiet >= WARNING.quietDays, words.quiet(quiet)),
      ],
      loans: () => [mark(!now.overdue, words.overdue(now.overdue))],
    }[need]();
  return markup`
    <section class="text warning">
      ${head(words.title, 'city')}
      <p>${words.asks(warning, WARNING)}</p>
      ${need === 'food' ? `<p class="week" aria-hidden="true">${days.join('')}</p>` : ''}
      <ul class="marks">${marks.join('')}</ul>
      <p><b>${words.left(until - Math.max(now.today, firstDay) + 1)}</b></p>
    </section>
  `;
}
function cityHtml() {
  const reasons = program.changes
    .slice(0, 8)
    .map(
      ({ day, amount, reason }) =>
        `<li><b>${say.signed(amount)}</b><span>${say.cap(reason)} (day ${day})</span></li>`,
    );
  return markup`
    ${warningHtml()}
    <section class="text">
      ${head('What the city noticed', 'city')}
      ${visitHtml()}
      ${reasons.length ? `<ul class="changes">${reasons.join('')}</ul>` : `<p>${say.PANEL.nothingNoticed}</p>`}
    </section>
    ${councilHtml()}
  `;
}

// what the buttons in the windows do
const actions = {
  interview: ({ applicant }) => program.begin('interview', applicant),
  ad: () => program.placeAd(),
  hire: ({ applicant }) => program.hire(applicant),
  dismiss: ({ applicant }) => program.dismissApplicant(applicant),
  letGo: ({ employee }) => program.letGo(employee),
  from: ({ employee, by }) => program.setHours(employee, employee.from + by, employee.hours),
  dayOff: ({ employee, day }) => program.setDayOff(employee, day),
  hours: ({ employee, by }) => program.setHours(employee, employee.from, employee.hours + by),
  raise: ({ employee, job }) => program.raiseJob(employee, job),
  // Below checking on cats, which never ends, these would not be reached.
  addJob: ({ employee, job }) => {
    if (job === 'plan') program.togglePlanning(employee);
    else
      program.setJobs(
        employee,
        job === 'trap' || job === 'clean' ? [job, ...employee.jobs] : [...employee.jobs, job],
      );
  },
  dropJob: ({ employee, job }) =>
    program.setJobs(
      employee,
      employee.jobs.filter(other => other !== job),
    ),
  talk: ({ resident }) => program.begin('talk', undefined, resident),
  list: ({ life }) => program.homes.list(life.cat),
  unlist: ({ life }) => program.homes.unlist(life.cat),
  buyTrap: () => place({ trap: 'new' }),
  place: ({ trap }) => place({ trap }),
  store: ({ trap }) => program.traps.put(trap, null),
  bowl: () => place({ bowl: null }),
  buyBowl: () => place({ newBowl: true }),
  portion: ({ by }) => program.setPortion(program.portion + by * RULES.portionStep),
  order: ({ bags }) => program.orderFood(bags),
  borrow: ({ lender, amount }) => program.borrow(lender, amount),
  repay: ({ loan }) => program.repay(loan),
  council: () => program.askCouncil(),
  stop: () => program.cancel(),
  planner: ({ employee }) => program.togglePlanning(employee),
  startPlan: ({ id }) => {
    program.startPlan(id);
    picked = null;
  },
  house: ({ house }) => place({ house }),
  box: () => place({ box: true }),
  buyHouse,
  vet: ({ life, trip }) => program.sendToVet(life.cat, trip ?? null),
};
function press(event) {
  const button = event.target.closest('button');
  if (!button) return;
  const { dataset } = button;
  if (dataset.tab) return openWindow(open.name, dataset.tab);
  if (dataset.ask) {
    asked = Number(dataset.ask);
    return showPanels();
  }
  if (dataset.home) {
    visited = program.neighbors.residents[Number(dataset.home)] ?? null;
    return showPanels();
  }
  if (dataset.cat) return viewCat(stories.lifeOf(Number(dataset.cat)));
  if (dataset.animal === 'all') {
    viewed = null;
    return openWindow('cats', 'Other animals');
  }
  if (dataset.animal) {
    const regular = animals.byId(Number(dataset.animal));
    return viewAnimal({ kind: regular.kind, regular });
  }
  if (button.id === 'back') {
    viewed = null;
    return openWindow('cats');
  }
  if (button.id === 'follow') {
    stories.follow(stories.followed === viewed ? null : viewed);
    if (stories.followed) soundscape.follow(viewed, performance.now() / 1000);
    return showPanels();
  }
  if (dataset.open) return openWindow(dataset.open);
  if (dataset.plan) {
    picked = picked === dataset.plan ? null : dataset.plan;
    return showPanels();
  }
  if (over || !dataset.do) return;
  const {
    do: action,
    applicant,
    employee,
    by,
    day,
    bags,
    job,
    loan,
    lender,
    amount,
    trap,
    resident,
    life,
    house,
    trip,
    id,
  } = dataset;
  if (actions[action])
    actions[action]({
      applicant: program.applicants[Number(applicant)],
      employee: program.staff[Number(employee)],
      by: Number(by),
      day: Number(day),
      bags: Number(bags),
      loan: program.loans.open[Number(loan)],
      trap: program.traps.places[Number(trap)],
      resident: program.neighbors.residents[Number(resident)],
      life: stories.lifeOf(Number(life)),
      house: program.houses[Number(house)],
      trip,
      id,
      lender,
      amount: Number(amount),
      job,
    });
  else program.begin(action);
  tellNews();
  if (program.dismissed) return finish(closingOf());
  showPanels();
}
$('content').addEventListener('click', press);
$('close').onclick = () => openWindow(null);
// A button that names a window opens it, and a second click on it closes it.
document.addEventListener('click', event => {
  const button = event.target.closest('#bar button');
  if (!button || placing) return;
  const { window: name } = button.dataset;
  if (name) openCommand(name);
});
/** Opens the start of a window, or closes it if that is what it shows already. */
function openCommand(name) {
  const inside = (name === 'cats' && viewed) || (name === 'neighbors' && visited);
  if (name === open.name && !inside) return openWindow(null);
  if (name === 'staff') chosen = program.applicants.length ? null : program.staff[0];
  if (name === 'cats') viewed = null;
  if (name === 'neighbors') visited = null;
  openWindow(name);
}
$('you').onclick = () => openWindow('you');
$('applicants').onclick = $('officeSign').onclick = () => {
  chosen = null;
  openWindow('staff');
};
$('staff').addEventListener('click', event => {
  const row = event.target.closest('button');
  if (row) showEmployee(program.staff[Number(row.dataset.employee)]);
});

// The job someone is on, as a small picture beside their face.
const DOING = {
  feed: 'food',
  watch: 'watch',
  guard: 'guard',
  trap: 'traps',
  clean: 'clean',
  plan: 'help',
};
// who is working, at the top left of the map
function showCrew() {
  const { task, staff, applicants } = program;
  const isFree = !task && program.yourDay.isOn();
  $('yourTask').textContent = task
    ? say.PANEL.doing[task.kind](task.applicant?.name ?? task.resident?.name)
    : isFree
      ? say.PANEL.idle
      : say.PANEL.off(program.yourDay.begins);
  if (isFree && !$('you').classList.contains('free')) bounce($('you'));
  $('you').classList.toggle('free', isFree);
  $('you').classList.toggle('off', !task && !isFree);
  $('you').style.setProperty('--share', task ? `${program.progress() * 100}%` : '0%');
  shownStaff = put(
    $('staff'),
    staff
      .map(
        (employee, i) =>
          markup`
            <button type="button" class="chip" data-employee="${i}" aria-label="${escapeHtml(employee.name)}" aria-pressed="${employee === chosen && open.name === 'staff'}">
              ${faceOf(employee.look)}
              ${employee.doing ? icon(DOING[employee.doing.job]) : ''}
              <small class="tip"></small>
            </button>
          `,
      )
      .join(''),
    shownStaff,
  );
  // what people are doing changes too often to rebuild the list for it
  staff.forEach((employee, i) => {
    const there = program.attendance(employee),
      chip = $('staff').children[i],
      { doing } = employee;
    if (!chip) return; // the mouse is down on one of them, so the list is not rebuilt yet
    if (arrivedNow.delete(employee)) bounce(chip);
    chip.classList.toggle('off', there !== 'working');
    chip.classList.toggle('missed', there === 'sick' || there === 'unpaid');
    setText(
      chip.querySelector('.tip'),
      `${employee.name}: ${say.staffShort(employee, there, doing?.cat && stories.nameOf(doing.cat.id))}`,
    );
  });
  if (applicants.length > Number($('waiting').textContent)) bounce($('applicants'));
  $('applicants').hidden = !applicants.length;
  $('waiting').textContent = applicants.length;
  $('waitingText').textContent = say.PANEL.waiting(applicants.length);
}
// A number in the bar jumps when it changes, and says by how much.
const counted = new Map(); // by the id of its element
function count(id, value, text = String(value), unit = '') {
  const element = $(id),
    change = value - (counted.get(id) ?? value);
  counted.set(id, value);
  setText(element, text);
  if (!change) return;
  bounce(element);
  const button = element.closest('button'),
    float = document.createElement('span');
  float.className = `float ${change > 0 ? 'up' : 'down'}`;
  float.textContent = `${change > 0 ? '+' : '−'}${unit}${Math.abs(change).toLocaleString('en-US')}`;
  button.querySelector('.float')?.remove();
  button.append(float);
  float.addEventListener('animationend', () => float.remove());
}
const setText = (element, text) => {
  if (element.textContent !== text) element.textContent = text;
};

// Cat houses are part of the simulator's painted land, which is painted again when one
// is placed, moved, or sold.
let paintedHouses = '';
function paintHouses() {
  const now = program.houses.map(({ spot }) => spot).join('|');
  if (now !== paintedHouses) resize();
  paintedHouses = now;
}
function showPanels() {
  if (!stories) return;
  const confidence = Math.round(program.confidence),
    day = Math.min(colony.today(), colony.YEAR_DAYS),
    cats = colony.livingCats(),
    thin = cats.filter(colony.isThin).length;
  count('confidence', confidence);
  $('dial').setAttribute('aria-valuenow', confidence);
  $('dial').style.setProperty('--share', `${confidence}%`);
  $('dial').classList.toggle('warned', Boolean(program.warning));
  $('showCity').dataset.tip = program.warning
    ? `${say.LAST_WARNING.title}, until day ${program.warning.until}`
    : say.PANEL.confidence;
  count('money', Math.round(program.money), dollars(program.money), '$');
  count('stock', Math.round(program.stock / 16), `${Math.round(program.stock / 16)} lb`);
  count('cats', cats.length);
  $('thin').textContent = thin ? `${thin} thin` : '';
  $('date').textContent =
    `${say.SEASONS[Math.min(3, Math.floor((day - 1) / colony.SEASON_DAYS))]}, day ${day} of ${colony.YEAR_DAYS}`;
  setText($('time'), say.time(colony.hourNow()));
  const [dawn, dusk] = colony.daylight().map(hour => (hour / 24) * 100);
  $('sun').style.setProperty('--begin', `${(program.yourDay.begins / 24) * 100}%`);
  $('sun').style.setProperty('--end', `${(YOUR_DAY.to / 24) * 100}%`);
  $('sun').style.setProperty('--dawn', `${dawn.toFixed(1)}%`);
  $('sun').style.setProperty('--dusk', `${dusk.toFixed(1)}%`);
  $('sun').firstElementChild.style.left = `${(colony.hourNow() / 24) * 100}%`;
  showCrew();
  showNews();
  showPlanButton();
  paintHouses();
  if (!open.name || held?.copy) return;
  if (open.name === 'staff' && chosen && !program.staff.includes(chosen)) chosen = null;
  shownContent = put($('content'), windows[open.name](), shownContent);
  const line = document.querySelector('[data-doing]');
  if (line) setText(line, doingOf(chosen));
  showTaskEnds();
}

// ---------- cards over the map ----------
function openCard(html, onClose) {
  setRunning(false);
  card.innerHTML = html;
  card.onclick = event => {
    const button = event.target.closest('button');
    if (!button || button.dataset.guide) return;
    card.close();
    onClose(button);
  };
  card.showModal();
}
card.addEventListener('cancel', event => event.preventDefault()); // a choice is needed

// ---------- the guide: what takes more than a few words ----------
// It lies over everything else, also over a card, and the clock waits for it.
const GUIDE = say.guide(
    {
      yourFrom: YOUR_DAY.from,
      yourTo: YOUR_DAY.to,
      interviewHours: TASK_HOURS.interview,
      talkHours: TASK_HOURS.talk,
      fadeHours: YOUR_DAY.fade,
      bag: RULES.bag / 16,
      surgery: TRAPS.surgery,
      trapPrice: TRAPS.price,
      visitors: HOMES.visitors,
      councilDays: RULES.councilStrings,
      mostInARow: RULES.mostInARow,
      adBrings: RULES.adBrings,
      bowlPrice: RULES.bowlPrice,
      bowlRest: RULES.bowlRest,
      inspectorBelow: RULES.inspectorBelow,
      worried: RULES.worried,
      treat: RULES.treat,
      treatWithPartner: EFFECTS.treat,
    },
    LENDERS,
    WARNING,
  ),
  guide = $('guide');
let playsAfterGuide = false;
function openGuide(subject) {
  const [title, paragraphs] = GUIDE[subject];
  guide.innerHTML = markup`
    <nav>
      ${Object.entries(GUIDE)
        .map(
          ([key, [name]]) =>
            `<button type="button" data-guide="${key}" aria-pressed="${key === subject}">${name}</button>`,
        )
        .join('')}
    </nav>
    <article>
      <h2>${title}</h2>
      ${paragraphs.map(text => `<p>${escapeHtml(text)}</p>`).join('')}
      <button type="button" class="main" data-shut>Close</button>
    </article>
  `;
  if (!guide.open) {
    playsAfterGuide = running;
    setRunning(false);
    guide.showModal();
  }
  guide.querySelector('[aria-pressed=true]').focus();
}
guide.addEventListener('close', () => {
  if (playsAfterGuide) setRunning(true);
});
guide.addEventListener('click', ({ target }) => {
  // a click beside it closes it too
  if (target === guide || target.closest('[data-shut]')) guide.close();
});
document.addEventListener('click', ({ target }) => {
  const subject = target.closest('[data-guide]')?.dataset.guide;
  if (subject && !placing) openGuide(subject);
});

// The clock waits for this one, as it does for nothing else that happens in the year: from
// here on the player has a few days, and should know it.
function showWarning() {
  const { warning } = program,
    words = say.LAST_WARNING;
  warnedOf = warning;
  place(null);
  showPanels();
  openCard(
    markup`
      <h2>${words.title}</h2>
      <p>${words.enough} ${words.happened(warning)}</p>
      <p><b>${words.asks(warning, WARNING)}</b></p>
      <p>${words.stakes(warning, WARNING)}</p>
      <button class="main" type="button" autofocus>${words.begin[warning.need]}</button>
    `,
    // still paused, so that there is time to look around
    () => openWindow({ food: 'food', neighbors: 'neighbors', loans: 'money' }[warning.need]),
  );
}
// The clock waits for the player's choice. Afterward it runs again if it ran before.
function showEvent() {
  const event = program.question,
    words = say.YEAR_EVENTS,
    yearLeft = colony.YEAR_DAYS - colony.today(),
    { employee } = event,
    worth = {
      all: `${say.signed(RULES.tookAll)} confidence`,
      half: `${say.signed(RULES.tookHalf)} confidence`,
      none: `${say.signed(RULES.tookNone)} confidence`,
      // they work 6 days of 7
      matching: employee ? dollars(((yearLeft * 6) / 7) * employee.hours * EVENTS.offer.raise) : '',
      meeting: say.PANEL.hours(TASK_HOURS.meeting),
    },
    isTooDear = option => option === 'boxes' && program.money < EVENTS.frost.boxesPrice,
    playedBefore = running;
  askedAbout = event;
  place(null);
  showPanels();
  openCard(
    markup`
      <h2>${words.titles[event.kind]}</h2>
      ${employee ? `<div class="offered">${faceOf(employee.look)}</div>` : ''}
      <p>${escapeHtml(words.tells(event, EVENTS))}</p>
      <div class="options">
        ${words
          .choices(event, EVENTS, worth)
          .map(
            ([option, label, means]) =>
              markup`
              <button type="button" data-option="${option}" ${isTooDear(option) ? 'disabled' : ''}>
                <b>${escapeHtml(label)}</b>
                <small>${escapeHtml(means)}</small>
              </button>
            `,
          )
          .join('')}
      </div>
    `,
    button => {
      program.answer(event, button.dataset.option);
      tellNews();
      if (program.dismissed) return finish(closingOf());
      showPanels();
      if (program.boxesLeft)
        place({ box: true }); // still paused, to look for a good place
      else setRunning(playedBefore);
    },
  );
}
const closingOf = () => (program.failedWarning ? say.CLOSING.warned : say.CLOSING.dismissed);

// The year, or what there was of it, on the card at the end.
function reviewHtml() {
  const lives = stories.allLives(),
    { helped, hurt } = sumsOf(program.changes),
    sums = list =>
      list.length
        ? list
            .map(({ cause, amount }) => `${say.SUMS[cause]} <b>${say.signed(amount)}</b>`)
            .join(', ')
        : say.REVIEW.nothing,
    chosen = program.events.filter(({ choice }) => choice).map(say.YEAR_EVENTS.chose),
    row = (title, text) => `<dt>${title}</dt><dd>${text}</dd>`,
    plans = BRANCHES.flatMap(({ steps }) => steps)
      .filter(program.plans.has)
      .map(id => say.PLANS_TEXT.plans[id].name.toLowerCase());
  return markup`
    <p class="score"><b>${say.REVIEW.confidence(Math.round(program.confidence))}</b></p>
    <dl class="review">
      ${row(say.REVIEW.helped, sums(helped))}
      ${row(say.REVIEW.hurt, sums(hurt))}
      ${row(say.REVIEW.cats, say.REVIEW.counted(catSums(lives)))}
      ${chosen.length ? row(say.REVIEW.chose, escapeHtml(chosen.join(', '))) : ''}
      ${plans.length ? row(say.REVIEW.plans, plans.join(', ')) : ''}
    </dl>
    <h3>${say.REVIEW.remember}</h3>
    ${toRemember(lives).map(rememberedHtml).join('')}
  `;
}
// A cat's name and face with the last thing that happened to it. A click shows its whole story.
const rememberedHtml = life => markup`
  <details class="remembered">
    <summary>
      ${catFace(life)}
      <span>
        <b>${escapeHtml(life.name)}</b>
        ${escapeHtml(life.story.at(-1).text)}
      </span>
    </summary>
    ${logHtml(life.story)}
  </details>
`;
function finish({ title, text }) {
  over = true;
  place(null);
  setRunning(false);
  showPanels();
  openCard(
    markup`
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(text)}</p>
      ${reviewHtml()}
      <p class="known">${say.AGAIN.seed(seed)}</p>
      <button class="main" type="button" autofocus>${say.AGAIN.newStreet}</button>${' '}
      <button type="button" data-same>${say.AGAIN.sameStreet}</button>
    `,
    button => {
      if (!('same' in button.dataset)) seed = newSeed();
      start();
    },
  );
}

// Everything that follows from the seed, on day 1 with nothing done yet.
function setUp() {
  colony.startColony(seed);
  graves.length = 0;
  stories = createStories(seed);
  program = createProgram(seed, {
    balanced,
    ...(TRIED in EVENTS && { coming: [{ kind: TRIED, heard: 2 }] }),
  });
  soundscape = createSoundscape(seed, speaker.play);
  animals = createAnimals(
    seed,
    program.neighbors.residents.map(({ name }) => name),
  );
  paintedHouses = '';
  resize();
  surroundings.start(colony.landOfMap(), colony.randomFrom(colony.scatter(seed * 109)));
  view.center(colony.officeAt().y / colony.mapHeight());
  showPanels();
}

function start() {
  over = false;
  trapHints.clear();
  viewed = null;
  inspected = null;
  open.name = null;
  forgetNews();
  counted.clear();
  chosen = visited = picked = null;
  asked = 0;
  open.tabs = {};
  setUp();
  place(null);
  openWindow(null);
  setSpeed(0.66);
  openCard(
    markup`
      <h2>${say.OPENING.title}</h2>
      ${say.OPENING.paragraphs.map(text => `<p>${text}</p>`).join('')}
      <label class="seed">
        <b>${say.OPENING.seed}</b>
        <input id="seed" inputmode="numeric" autocomplete="off" maxlength="5" value="${seed}">
        <span>${say.OPENING.seedMeans}</span>
      </label>
      <label class="rule">
        <input type="checkbox" id="balanced" ${balanced ? 'checked' : ''}>
        <span>
          <b>${say.OPENING.balanced}</b>
          ${say.OPENING.balancedMeans}
        </span>
      </label>
      <button class="main" type="button" autofocus>${say.OPENING.begin}</button>
    `,
    () => {}, // still paused: the player presses Play
  );
  // the street behind the card changes as soon as another seed is typed
  $('seed').onchange = () => {
    const typed = seedIn($('seed').value);
    if (typed && typed !== seed) {
      seed = typed;
      setUp();
    }
    $('seed').value = seed;
  };
  $('balanced').onchange = () => {
    balanced = $('balanced').checked;
    setUp();
  };
}

for (const place of document.querySelectorAll('[data-icon]'))
  place.innerHTML = icon(place.dataset.icon);
$('pause').onclick = () => setRunning(false);
// one triangle more for each speed
document.querySelectorAll('[data-speed]').forEach((button, i) => {
  button.innerHTML = markup`
    <svg viewBox="0 0 ${10 + i * 8} 20" aria-hidden="true">
      ${Array.from({ length: i + 1 }, (_, j) => `<path d="M${j * 8} 3l10 7-10 7z"/>`).join('')}
    </svg>
  `;
  button.onclick = () => {
    setSpeed(Number(button.dataset.speed));
    setRunning(true);
  };
});
// ---------- sound ----------
const speaker = createSpeaker(seed, showSound);
function showSound() {
  const { muted, background, effects } = speaker.settings;
  $('sound').dataset.state = speaker.state;
  $('mute').innerHTML = icon(muted ? 'muted' : 'sound');
  $('mute').setAttribute('aria-pressed', String(muted));
  $('backgroundVolume').value = background;
  $('effectsVolume').value = effects;
}
// It goes on quietly at a pause, when no frames are drawn.
setInterval(() => {
  if (!document.hidden)
    speaker.keepUp(soundscape.background(performance.now() / 1000, speed, running));
}, 100);
function toggleMute() {
  speaker.change({ muted: !speaker.settings.muted });
  showSound();
}
$('mute').onclick = toggleMute;
$('backgroundVolume').oninput = ({ target }) =>
  speaker.change({ background: Number(target.value) });
$('effectsVolume').oninput = ({ target }) => speaker.change({ effects: Number(target.value) });
$('effectsVolume').onchange = () => speaker.play('click'); // so that the new volume is heard
// the arrow keys move the slider in use, and not the map as well
$('sound').addEventListener('keydown', event => {
  if (event.code.startsWith('Arrow')) event.stopPropagation();
});
// the browser allows sound from the first click or key on
addEventListener('keydown', () => speaker.start(), true);
addEventListener(
  'click',
  ({ target }) => {
    speaker.start();
    if (target.closest?.('button')) speaker.play('click');
  },
  true,
);
showSound();

$('closer').onclick = () => view.zoomBy(1.4);
$('farther').onclick = () => view.zoomBy(1 / 1.4);
const PAN = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] };
addEventListener('keydown', event => {
  if (card.open || guide.open) return;
  if (event.code === 'Escape' && held) return dropCard(false);
  if (event.code === 'Escape') placing ? place(null) : openWindow(null);
  if (!(event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || placing)) {
    // the digits from 1 on, along the row and on the number pad, are the commands in the bar
    const digit = /^(?:Digit|Numpad)([1-9])$/.exec(event.code)?.[1],
      command = digit && $('dock').children[digit - 1]?.dataset.window;
    if (command) openCommand(command);
    if (event.code === 'KeyX') dismissNews();
    if (event.code === 'KeyC') openCommand('cats');
    if (event.code === 'KeyH') openCommand('news');
    if (event.code === 'KeyM' && !event.repeat) toggleMute();
  }
  if (event.key === '?' && !placing) return openGuide('start');
  if (event.key === '+' || event.key === '=') view.zoomBy(1.2);
  if (event.key === '-') view.zoomBy(1 / 1.2);
  // Shift + . and Shift + , on most keyboards, as on YouTube
  if (event.key === '>' && !event.repeat) changeSpeed(1);
  if (event.key === '<' && !event.repeat) changeSpeed(-1);
  if (PAN[event.code]) view.move(...PAN[event.code]);
  if (event.code !== 'Space') return;
  event.preventDefault();
  if (!event.repeat) setRunning(!running);
});
// The space bar only ever pauses or plays. Without this, it would also press
// the button that was clicked last; Enter still presses buttons.
addEventListener('keyup', event => {
  if (event.code === 'Space' && !card.open && !guide.open) event.preventDefault();
});
const repaint = () => {
  if (stories) resize();
  wake(); // a canvas of a new size is empty until the next frame
};
const view = createMapView($('street'), $('sheet'), repaint, {
  x: MARGIN.x / colony.mapWidth(),
  y: MARGIN.y / colony.mapWidth(),
});

start();
requestAnimationFrame(frame);
