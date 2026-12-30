// The page: the clock, the controls, the map and the side panel. It asks
// colony.js about the colony, stories.js about the cats' lives, and
// program.js about the player's money, time and standing.
import * as colony from './colony.js';
import * as say from './messages.js';
import { createStories } from './stories.js';
import { createProgram, RULES, TASK_DAYS } from './program.js';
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
  program,
  report = '', // what the player's last task came to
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
    const done = program.step();
    stories.look();
    program.collectNews().forEach(stories.announce);
    stepsOwed--;
    if (program.dismissed) return finish(say.CLOSING.dismissed);
    if (!colony.livingCats().length) return finish(say.CLOSING.empty);
    if (colony.today() > colony.YEAR_DAYS)
      return finish(say.CLOSING.year(colony.livingCats().length, Math.round(program.confidence)));
    if (done) return askWhatNext(done);
    if (performance.now() - started > STEP_BUDGET_MS) break;
  }
  // a slow computer runs slower instead of falling further behind
  if (stepsOwed > speed * 15) stepsOwed = 0;
}

// The player is free: stop the clock and ask.
function askWhatNext(text) {
  report = text;
  setRunning(false);
  showTab('program');
  showPanels();
  $('program').scrollTop = 0;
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
  showTab('cat');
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

// ---------- the program: what to do next ----------
const dollars = amount => `$${Math.floor(amount).toLocaleString('en-US')}`;
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
function choice(action, label, cost, disabled, data = '') {
  return `<button type="button" data-do="${action}" ${data} ${disabled ? 'disabled' : ''}>${escapeHtml(label)} <small>${escapeHtml(cost)}</small></button>`;
}
const answersHtml = person =>
  person.known
    .map(trait => {
      const truth = say.answer(trait, colony.traitsOf(person.person), colony.RAIN_KEEPS_HOME);
      return `<p class="known">${escapeHtml(truth)}</p>`;
    })
    .join('');

function candidateHtml(candidate, i) {
  const who = `data-candidate="${i}"`,
    { task, caretaker } = program,
    questions = say.TRAITS.filter(trait => !candidate.known.includes(trait)).map(
      trait =>
        `<button type="button" data-do="ask" ${who} data-question="${trait}" ${task ? 'disabled' : ''}>${say.QUESTIONS[trait]}</button>`,
    ),
    hire = choice(
      'hire',
      caretaker ? `Hire instead of ${caretaker.name}` : `Hire ${candidate.name}`,
      dollars(RULES.hireCost),
      program.money < RULES.hireCost,
      who,
    );
  return `<div class="person"><h3>${escapeHtml(candidate.name)}, ${candidate.age}</h3><p>${say.CLAIMS[candidate.claim]}</p>${answersHtml(candidate)}${
    questions.length ? `<p class="asks"><span>${say.PANEL.ask}</span>${questions.join('')}</p>` : ''
  }${hire}</div>`;
}

function programHtml() {
  const { task, caretaker, candidates, changes } = program,
    raised = program.fundraiserIsSoon ? RULES.fundraiser / 2 : RULES.fundraiser;
  const now = task
    ? `<section class="task"><h2>${escapeHtml(say.PANEL.doing[task.kind](task.candidate?.name))}</h2><div class="bar"><i id="progress"></i></div><p>${plural(program.daysLeft(), 'day')} left</p>${choice('stop', 'Stop', 'loses the time spent', false)}</section>`
    : `<section>${report ? `<p class="report">${escapeHtml(report)}</p>` : ''}<h2>${report ? say.PANEL.next : say.PANEL.first}</h2></section>`;
  const actions = [
    choice(
      'feed',
      'Fill the bowls yourself',
      `${plural(TASK_DAYS.feed, 'day')}, food`,
      task || program.money < 1,
    ),
    choice(
      'fundraiser',
      'Run a fundraiser',
      `${plural(TASK_DAYS.fundraiser, 'day')}, brings ${dollars(raised)}`,
      task,
    ),
  ];
  if (!program.askedCouncil)
    actions.push(
      choice(
        'council',
        `Ask the city for ${dollars(RULES.councilMoney)}`,
        `${say.signed(RULES.councilPrice)} confidence`,
        false,
      ),
    );
  const feeding =
    caretaker &&
    `<p><b>${escapeHtml(caretaker.name)}.</b> ${say.PANEL.record(caretaker.fed, caretaker.missed)}</p>${answersHtml(caretaker)}${choice('letGo', `Let ${caretaker.name} go`, 'free', false)}`;
  const reasons = changes
    .slice(0, 5)
    .map(
      ({ day, amount, reason }) =>
        `<li><b>${say.signed(amount)}</b><span>${say.cap(reason)} (day ${day})</span></li>`,
    );
  const doing = `<section>${actions.join('')}</section>`,
    people = `<section><h2>Would take over</h2>${candidates.map(candidateHtml).join('') || '<p>Nobody right now.</p>'}</section>`,
    noticed = reasons.length
      ? `<section><h2>What the city noticed</h2><ul class="cats changes">${reasons.join('')}</ul></section>`
      : '';
  // whoever is needed most comes first
  return caretaker
    ? `${now}${doing}<section><h2>Caretaker</h2>${feeding}</section>${noticed}${people}`
    : `${now}${people}${doing}${noticed}`;
}

$('program').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || over) return;
  const candidate = program.candidates[Number(button.dataset.candidate)],
    action = button.dataset.do;
  if (action === 'hire') program.hire(candidate);
  else if (action === 'letGo') program.letGo();
  else if (action === 'council') program.askCouncil();
  else if (action === 'stop') {
    program.cancel();
    report = say.PANEL.idle;
  } else {
    if (action === 'ask')
      program.begin('interview', { candidate, question: button.dataset.question });
    else program.begin(action);
    report = say.PANEL.idle;
    setRunning(true); // choosing a task starts the clock
  }
  program.collectNews().forEach(stories.announce);
  if (program.dismissed) return finish(say.CLOSING.dismissed);
  showPanels();
});

function showTab(name) {
  for (const id of ['program', 'cat']) $(id).hidden = id !== name;
  $('programTab').setAttribute('aria-selected', String(name === 'program'));
  $('catsTab').setAttribute('aria-selected', String(name === 'cat'));
}
$('programTab').onclick = () => showTab('program');
$('catsTab').onclick = () => showTab('cat');

let shownProgram = '';
function showProgram() {
  const confidence = Math.round(program.confidence);
  $('confidence').textContent = confidence;
  $('confidenceBar').setAttribute('aria-valuenow', confidence);
  $('confidenceBar').firstChild.style.width = `${confidence}%`;
  $('money').textContent = dollars(program.money);
  shownProgram = put($('program'), programHtml(), shownProgram);
  if (program.task) $('progress').style.width = `${program.progress() * 100}%`;
}

function showPanels() {
  if (!stories) return;
  showProgram();
  const day = Math.min(colony.today(), colony.YEAR_DAYS),
    cats = colony.livingCats(),
    thin = cats.filter(colony.isThin).length;
  $('date').textContent =
    `${say.SEASONS[Math.min(3, Math.floor((day - 1) / colony.SEASON_DAYS))]}, day ${day} of ${colony.YEAR_DAYS}`;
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
  setRunning(false);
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
  program = createProgram(SEED);
  report = '';
  showTab('program');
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
  if (event.code !== 'Space' || card.open) return;
  event.preventDefault();
  if (!event.repeat) setRunning(!running);
});
// The space bar only ever pauses or plays. Without this, it would also press
// the button that was clicked last; Enter still presses buttons.
addEventListener('keyup', event => {
  if (event.code === 'Space' && !card.open) event.preventDefault();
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
