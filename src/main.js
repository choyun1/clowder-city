// The page: the clock, the controls, the map and the side panel. It asks
// colony.js about the colony, stories.js about the cats' lives, and
// program.js about the player's money, time and standing.
import * as colony from './colony.js';
import * as say from './messages.js';
import { createStories } from './stories.js';
import { createProgram, wageFor, RULES, TASK_DAYS } from './program.js';
import { LENDERS, toPayBack } from './loans.js';
import { NEIGHBORS } from './neighbors.js';
import { TRAPS } from './traps.js';
import { portrait } from './portrait.js';
import { faceOf, drawFromAbove } from './people-looks.js';
import { draw } from '../vendor/cat-colony-sim/src/ui/draw.js';
import { resize, seasonRepaint } from '../vendor/cat-colony-sim/src/ui/paint.js';

const SEED = 1002; // the hand-picked street; the same seed always plays out the same way
// Which people apply: a new number each game, unless the player asks for the same
// again. It only picks the game; everything inside the game follows from it.
const newPeople = () => crypto.getRandomValues(new Uint16Array(1))[0];
const FRAME_MS = 1000 / 30,
  STEP_BUDGET_MS = 26, // time a frame may spend running the colony before it draws
  CLICK_RANGE = 26, // px on the map
  NOTE_MS = 8000, // how long a note stays in the corner
  ARRIVED_MS = 3000, // shorter, since someone arrives nearly every day
  MOST_NOTES = 3;

const $ = id => document.getElementById(id);
const map = $('map'),
  card = $('card');
let stories,
  program,
  viewed, // the life (stories.js) shown in the side panel, or null for the list of cats
  chosen = null, // the staff member whose card was opened from the map; ringed there
  placing = null, // { trap }, { bowl: null } or { bowl }: what a click on the map puts down
  people = 0,
  balanced = true, // the first applicants are equally good; the player's choice
  running = false,
  speed = 1,
  over = false,
  stepsOwed = 0,
  lastFrame = 0,
  frames = 0;

// ---------- text helpers ----------
const escapeHtml = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const logHtml = entries =>
  `<ol class="log">${entries.map(({ day, text, ids }) => `<li${ids && ids.some(id => stories.followed && stories.followed.id === id) ? ' class="mine"' : ''}><span>Day ${day}</span>${escapeHtml(text)}</li>`).join('')}</ol>`;
const looksOf = life => {
  const kind = colony.isKitten(life.cat) ? 'kitten' : colony.isFemale(life.cat) ? 'female' : 'male';
  return `${say.cap(colony.coatOf(life.cat).name)}, ${kind}${colony.isNeutered(life.cat) ? ', neutered' : ''}`;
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
    program.step();
    stories.look(program.onlookers());
    for (const { cat, eye } of program.collectChecked()) stories.checkedOn(cat, eye);
    tellNews();
    stepsOwed--;
    if (program.dismissed) return finish(say.CLOSING.dismissed);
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
    if (performance.now() - started > STEP_BUDGET_MS) break;
  }
  // a slow computer runs slower instead of falling further behind
  if (stepsOwed > speed * 15) stepsOwed = 0;
}

// ---------- notes in the corner of the map ----------
// What happens in the program is also a note for a few seconds. The clock
// keeps running: noticing it is up to the player. A click opens the place it is about.
function tellNews() {
  for (const { text, place, arrived } of program.collectNews()) {
    if (!arrived) stories.announce(text);
    const note = document.createElement('button');
    note.type = 'button';
    note.innerHTML = `${arrived ? faceOf(arrived.look) : ''}${escapeHtml(text)}`;
    note.className = arrived ? 'arrived' : '';
    note.onclick = () => {
      note.remove();
      if (program.staff.includes(arrived)) return showEmployee(arrived);
      showTab(place);
      showPanels();
    };
    $('notes').append(note);
    setTimeout(() => note.remove(), arrived ? ARRIVED_MS : NOTE_MS);
    // arrivals make room first, so that they never push out something that matters
    while ($('notes').children.length > MOST_NOTES)
      ($('notes').querySelector('.arrived') ?? $('notes').firstChild).remove();
  }
}
$('idle').onclick = () => showTab('program');

function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden || now - lastFrame < FRAME_MS - 3) return;
  const elapsed = Math.min(250, now - lastFrame);
  lastFrame = now;
  if (running) advance(elapsed);
  draw();
  drawStaff();
  placeTags();
  showMarks();
  if (++frames % 8 === 0) {
    seasonRepaint();
    showPanels();
  }
}

// ---------- the map ----------
// Staff look like their portraits. The simulator draws everyone the same, so
// they are drawn again on top, on the canvas as it leaves it: in map px.
function drawStaff() {
  const layers = colony.layersOverMap(),
    pen = map.getContext('2d');
  for (const employee of program.staff)
    if (colony.isOut(employee.person))
      drawFromAbove(
        pen,
        { ...colony.positionOf(employee.person), facing: colony.facingOf(employee.person) },
        employee.look,
        layers,
        employee === chosen && !$('office').hidden,
      );
}
// Opens someone's card in the office.
function showEmployee(employee) {
  chosen = employee;
  opened.add(employee.name); // what interviews showed, too
  view(null); // no cat is outlined at the same time
  showTab('office');
  showPanels();
  document
    .querySelector(`[data-person="${program.staff.indexOf(employee)}"]`)
    .scrollIntoView({ block: 'start' });
}
// the name of the cat the player follows, just above it
function placeTags() {
  const office = colony.officeAt(); // over the word the simulator writes under the house
  $('officeSign').style.left = `${(office.x / colony.mapWidth()) * 100}%`;
  $('officeSign').style.top = `${((office.y + 65) / colony.mapWidth()) * map.clientWidth}px`;
  const scale = map.clientWidth / colony.mapWidth(),
    shown = [stories.followed].filter(life => life && !life.to && !life.cat.held),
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
// The traps, the houses of annoyed neighbors, a bowl about to be moved, and
// what helps the player choose a spot. Drawn over the simulator's own map.
let shownMarks = '';
function showMarks() {
  const width = colony.mapWidth(),
    size = (15 * width) / map.clientWidth, // map px for 15 px on the screen
    label = (x, y, text) =>
      `<text x="${x}" y="${y}" font-size="${size.toFixed(1)}">${escapeHtml(text)}</text>`,
    circle = (x, y, r, look) => `<circle cx="${x}" cy="${y}" r="${r}" ${look}/>`,
    line = 'stroke="#fff" stroke-width="3" stroke-dasharray="9 7"',
    { residents, isAnnoyed } = program.neighbors,
    { bowlMove } = program;
  let html = '';
  if (placing?.bowl) {
    for (const { neighbor } of residents)
      html += circle(neighbor.x, neighbor.y, NEIGHBORS.hears, 'fill="#b3202c" fill-opacity="0.22"');
    html += circle(placing.bowl.x, placing.bowl.y, RULES.bowlRange, `fill="none" ${line}`);
  } else if (placing && 'bowl' in placing)
    for (const { x, y } of colony.bowlsOut()) html += circle(x, y, 30, `fill="none" ${line}`);
  if (bowlMove) {
    const { bowl, spot } = bowlMove;
    html += `<line x1="${bowl.x}" y1="${bowl.y}" x2="${spot[0]}" y2="${spot[1]}" ${line}/>${circle(...spot, 16, `fill="#3d7cc9" fill-opacity="0.6" ${line}`)}`;
  }
  for (const { id, spot, open } of program.traps.places)
    if (spot)
      html += `<rect x="${spot[0] - 13}" y="${spot[1] - 8}" width="26" height="16" rx="3" fill="${open ? 'none' : '#28303466'}" stroke="${open ? '#fff' : '#d5dde2'}" stroke-width="3"/>${label(spot[0], spot[1] - 14, `Trap ${id}`)}`;
  for (const resident of residents)
    if (isAnnoyed(resident))
      html += label(resident.neighbor.x, resident.neighbor.y - 12, `${resident.name} !`);
  if (html !== shownMarks) {
    $('marks').setAttribute('viewBox', `0 0 ${width} ${colony.mapHeight()}`);
    $('marks').innerHTML = html;
  }
  shownMarks = html;
}
// Starts or stops choosing a spot on the map.
function place(what, note = '') {
  placing = what;
  $('placing').hidden = !what;
  $('corner').hidden = Boolean(what); // the notes would cover part of the map
  if (what)
    $('placing').textContent =
      `${note || (what.trap ? say.STREET.placeTrap : what.bowl ? say.STREET.placeBowl : say.STREET.pickBowl)} ${say.STREET.stop}.`;
  showMarks();
}
function putDown(x, y) {
  if (placing.trap) {
    if (!colony.canStandAt([x, y])) return place(placing, say.STREET.ground);
    program.traps.put(placing.trap, [x, y]);
  } else if (!placing.bowl) {
    const bowl = colony.bowlsOut().find(bowl => Math.hypot(bowl.x - x, bowl.y - y) < 40);
    return bowl ? place({ bowl }) : place(placing, say.STREET.noBowl);
  } else {
    const refused = program.bowlRefusal(placing.bowl, [x, y]);
    if (refused) return place(placing, say.STREET[refused]);
    program.moveBowl(placing.bowl, [x, y]);
  }
  place(null);
  showPanels();
}
map.addEventListener('click', event => {
  const scale = colony.mapWidth() / map.clientWidth,
    box = map.getBoundingClientRect(),
    x = (event.clientX - box.left) * scale,
    y = (event.clientY - box.top) * scale;
  if (placing) return over || putDown(x, y);
  let nearest = null,
    distance = CLICK_RANGE;
  const consider = (thing, body) => {
    const at = colony.positionOf(body),
      away = Math.hypot(at.x - x, at.y - y);
    if (away < distance) [nearest, distance] = [thing, away];
  };
  // people first, since they come and go at the office door
  for (const employee of program.staff)
    if (colony.isOut(employee.person)) consider(employee, employee.person);
  const employee = nearest;
  for (const cat of colony.livingCats()) if (!cat.held) consider(cat, cat);
  if (employee && nearest === employee) return showEmployee(employee);
  const office = colony.officeAt();
  if (Math.abs(x - office.x) < 72 && Math.abs(y - office.y) < 46) return showTab('office');
  if (nearest) return view(stories.lifeOf(nearest.id));
  const home = program.neighbors.residents.findIndex(
    ({ neighbor }) => Math.hypot(neighbor.x - x, neighbor.y - y) < CLICK_RANGE,
  );
  if (home < 0) return;
  showTab('program');
  opened.add('neighbors');
  showPanels();
  document.querySelector(`[data-home="${home}"]`).scrollIntoView({ block: 'center' });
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
  if (html === before) return html;
  // the button in use keeps the keyboard's focus
  const used = element.contains(document.activeElement) ? document.activeElement : null,
    same =
      used &&
      Object.entries(used.dataset)
        .map(([key, value]) => `[data-${key}="${value}"]`)
        .join('');
  element.innerHTML = html;
  if (same) element.querySelector(same)?.focus({ preventScroll: true });
  return html;
}
const tie = (label, life) =>
  life
    ? `<p class="ties">${label} <button type="button" data-cat="${Number(life.id)}">${escapeHtml(life.name)}</button></p>`
    : '';

const conditionOf = cat =>
  colony.isThin(cat) ? 'thin' : colony.isOutOfEnergy(cat) ? 'hungry' : '';

// every cat, the one the player follows first, then by name; the ones that are gone below
function listHtml() {
  const lives = stories
      .allLives()
      .sort(
        (a, b) =>
          (b === stories.followed) - (a === stories.followed) || a.name.localeCompare(b.name),
      ),
    row = life => {
      const note = life.to ? `until day ${life.to}` : conditionOf(life.cat);
      return `<li><button type="button" data-cat="${Number(life.id)}">${portrait(colony.coatOf(life.cat))}<b>${escapeHtml(life.name)}</b>${stories.followed === life ? '<i>following</i>' : ''}<small>${note}</small></button></li>`;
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
  const known = stories.knownFacts(life);
  html += `<p class="impressions">${escapeHtml(known.length ? `${stories.impressions(life).join('. ')}. ${say.howMuchKnown(known.length, life.facts.length)}` : say.NOTHING_KNOWN)}</p>`;
  if (!gone) {
    const rival = colony.rivalOf(cat),
      friend = colony
        .friendIds(cat)
        .map(stories.lifeOf)
        .find(other => other && !other.to);
    // who a cat gets on with is part of what there is to find out
    if (known.includes('company')) html += tie('Often with', friend);
    if (known.includes('temper'))
      html += tie('Has been losing to', rival && stories.lifeOf(rival.id));
    html += `<button id="follow" type="button" aria-pressed="${stories.followed === life}">${stories.followed === life ? 'Stop following' : 'Follow'} ${escapeHtml(life.name)}</button>`;
  }
  return html + `<h3>${escapeHtml(life.name)}'s story</h3>` + logHtml([...life.story].reverse());
}

// ---------- the program: what to do next ----------
const dollars = amount => `$${Math.floor(amount).toLocaleString('en-US')}`;
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
function choice(action, label, cost, disabled, data = '') {
  return `<button type="button" data-do="${action}" ${data} ${disabled ? 'disabled' : ''}>${escapeHtml(label)} <small>${escapeHtml(cost)}</small></button>`;
}
// Buttons that lower and raise a number, with the number between them.
const stepper = (action, label, value, who = '') =>
  `<p class="stepper"><span>${escapeHtml(label)}</span><button type="button" data-do="${action}" data-by="-1" ${who} aria-label="${escapeHtml(label)}: less">−</button><b>${escapeHtml(value)}</b><button type="button" data-do="${action}" data-by="1" ${who} aria-label="${escapeHtml(label)}: more">+</button></p>`;
const pounds = ounces => `${(ounces / 16).toFixed(1)} lb`;

// ---------- the office: staff and applicants ----------
const knownHtml = ({ known, claim }) =>
  `<p>${say.CLAIMS[claim]}</p>` +
  (known
    ? say.TRAITS.map(
        trait => `<p class="known">${escapeHtml(say.describeTrait(trait, known[trait]))}</p>`,
      ).join('')
    : `<p class="known">${say.PANEL.notMet}</p>`);

function applicantHtml(applicant, i) {
  const who = `data-applicant="${i}"`,
    { name, age, known } = applicant;
  return `<div class="person"><div class="name">${faceOf(applicant.look)}<h3>${escapeHtml(name)}, ${age}</h3></div>${knownHtml(applicant)}${choice(
    'interview',
    known ? 'Interview again' : 'Interview',
    `${plural(TASK_DAYS.interview, 'day')}${known ? ', to know more exactly' : ''}`,
    program.task,
    who,
  )}${choice('hire', `Hire ${name}`, dollars(RULES.hireCost), program.loans.collectors || program.money < RULES.hireCost, who)}${choice('dismiss', 'Turn down', 'free', false, who)}</div>`;
}

// what someone's work has shown
const shownHtml = ({ history }) =>
  history.length
    ? `<h4>${say.PANEL.soFar}</h4>${say.PANEL.shown(history)
        .map(text => `<p>${text}</p>`)
        .join('')}`
    : '';
// what they did lately
function historyHtml({ history }) {
  if (!history.length) return '';
  const days = history
    .slice(-3)
    .reverse()
    .map(
      workDay =>
        `<li><span>${workDay.day === colony.today() ? say.PANEL.today : `Day ${workDay.day}`}</span>${say.PANEL.workDay(workDay)}</li>`,
    );
  return `<h4>${say.PANEL.lastDays}</h4><ol class="log">${days.join('')}</ol>`;
}
function employeeHtml(employee, i) {
  const who = `data-employee="${i}"`,
    { name, age, from, hours, jobs, came, missed, startsDay } = employee,
    list = jobs
      .map(
        (job, rank) =>
          `<li><span>${rank ? (rank === jobs.length - 1 ? 'Last' : 'Then') : 'First'}</span>${say.PANEL.jobs[job]}${rank ? `<button type="button" data-do="raise" data-job="${job}" ${who} aria-label="${say.PANEL.jobs[job]}: more important">↑</button>` : ''}</li>`,
      )
      .join('');
  return `<div class="person${employee === chosen ? ' chosen' : ''}" data-person="${i}"><div class="name">${faceOf(employee.look)}<div><h3>${escapeHtml(name)}, ${age}</h3><p data-doing="${i}"></p></div></div><p>${say.PANEL.record(came, missed, startsDay)} ${dollars(wageFor(from, hours))} a day.</p>${shownHtml(employee)}<h4>${say.PANEL.priorities}</h4><p class="known">${say.PANEL.prioritiesMean}</p><ol class="jobs">${list}</ol>${choice('trapping', jobs.includes('trap') ? 'Stop trapping cats' : 'Also trap cats', '', false, who)}<h4>${say.PANEL.workHours}</h4>${stepper('from', 'Starts at', say.clock(from), who)}${stepper('hours', `Works until ${say.clock((from + hours) % 24)}`, plural(hours, 'hour'), who)}${historyHtml(employee)}<details data-known="${escapeHtml(name)}" ${opened.has(name) ? 'open' : ''}><summary>What you know about ${escapeHtml(name)}</summary>${knownHtml(employee)}</details>${choice('letGo', `Let ${name} go`, 'free', false, who)}</div>`;
}
const opened = new Set(); // which details are open: names of staff, loans, or neighbors
// Noted at the click, before the browser opens it: the panel may be rebuilt in between.
for (const id of ['office', 'program'])
  $(id).addEventListener('click', ({ target }) => {
    const details = target.closest('summary')?.parentElement;
    if (details) opened[details.open ? 'delete' : 'add'](details.dataset.known);
  });

function officeHtml() {
  const { staff, applicants } = program;
  return `<section><h2>Staff</h2>${staff.map(employeeHtml).join('') || `<p>${say.PANEL.noStaff}</p>`}<p class="known">${say.PANEL.pay}</p></section><section><h2>Would like to work here</h2>${program.needsApproval ? `<p>${say.PANEL.approval(program.approvalUntil)}</p>` : ''}${applicants.map(applicantHtml).join('') || `<p>${say.PANEL.noApplicants}</p>`}</section>`;
}

// ---------- the program: your time, food, money and the city ----------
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
  return `<section><h2>Food</h2><p>${pounds(stock)} in the storeroom.${ordered ? ` ${plural(ordered, 'bag')} coming tomorrow morning.` : ''}</p>${
    foodYesterday?.out
      ? `<p>${say.PANEL.foodYesterday(pounds(foodYesterday.out), foodYesterday.cats, pounds(foodYesterday.stolen))}</p>`
      : ''
  }${stepper('portion', 'Ask staff for, per cat a day', `${portion} oz`)}${order(1)}${order(5)}<p class="known">${say.PANEL.bag(RULES.bag / 16)}</p></section>`;
}

function bowlsHtml() {
  const wait = program.bowlWait();
  return `<section><h2>Bowls</h2><p class="known">${program.bowlMove ? say.STREET.bowlWaiting : wait ? say.STREET.bowlWait(wait) : say.STREET.bowls}</p>${choice('bowl', program.bowlMove ? 'Choose again' : 'Move a bowl', 'free', wait > 0)}</section>`;
}
function trapsHtml() {
  const rows = program.traps.places
    .map(({ id, spot, open }, i) => {
      const which = `data-trap="${i}"`;
      return `<p><b>Trap ${id}.</b> ${open ? 'Open now.' : spot ? 'On the street.' : 'In the storeroom.'}</p>${choice('place', spot ? 'Move it' : 'Place it on the map', '', open, which)}${spot ? choice('store', 'Take it in', '', open, which) : ''}`;
    })
    .join('');
  return `<section><h2>Traps</h2><p>${say.STREET.neutered(program.neutered, TRAPS.surgery)}</p>${rows}<p class="known">${say.STREET.traps}</p></section>`;
}
function neighborsHtml() {
  const { residents, isAnnoyed, isClose } = program.neighbors,
    row = resident => {
      const { name, reason, talkedDay } = resident,
        i = residents.indexOf(resident);
      return `<div class="neighbor" data-home="${i}"><h3>${escapeHtml(name)}</h3><p>${isClose(resident) ? say.STREET.close : isAnnoyed(resident) ? say.STREET.annoyed : say.STREET.isCalm}. ${reason ? `${say.STREET.said(talkedDay)} ${say.THEY_SAY[reason]}` : isAnnoyed(resident) ? say.STREET.notAsked : ''}</p>${reason && say.HELPS[reason] ? `<p class="known">${say.HELPS[reason]}</p>` : ''}${choice('talk', `Talk with ${name}`, plural(TASK_DAYS.talk, 'day'), program.task, `data-resident="${i}"`)}</div>`;
    },
    annoyed = residents.filter(isAnnoyed),
    calm = residents.filter(resident => !isAnnoyed(resident));
  return `<section><h2>Neighbors</h2>${annoyed.map(row).join('')}${calm.length ? `<details data-known="neighbors" ${opened.has('neighbors') ? 'open' : ''}><summary>${say.STREET.calm(calm.length)}</summary>${calm.map(row).join('')}</details>` : ''}</section>`;
}

function loansHtml() {
  const { open, refusal, collectors } = program.loans,
    owing = open
      .map(
        (loan, i) =>
          `<p><b>${escapeHtml(say.cap(say.LENDER_NAMES[loan.lender]))}.</b> ${say.LOANS.status(loan)}</p>${loan.coming ? '' : choice('repay', 'Pay back now', dollars(Math.ceil(loan.owed)), program.money < loan.owed, `data-loan="${i}"`)}`,
      )
      .join(''),
    offers = Object.entries(LENDERS)
      .map(([id, lender]) => {
        const refused = refusal(id, colony.today(), program.confidence);
        return `<h3>${escapeHtml(say.cap(say.LENDER_NAMES[id]))}</h3><p class="known">${refused ? say.LOANS.refused[refused](lender) : say.LOANS.terms(lender)}</p>${
          refused
            ? ''
            : lender.amounts
                .map(amount =>
                  choice(
                    'borrow',
                    `Borrow ${dollars(amount)}`,
                    `pay back ${dollars(toPayBack(id, amount))}`,
                    false,
                    `data-lender="${id}" data-amount="${amount}"`,
                  ),
                )
                .join('')
        }`;
      })
      .join('');
  return `<section>${collectors ? `<h2>Collectors</h2><p>${say.LOANS.collectors(collectors.owed, collectors.until)}</p>` : ''}${owing ? `<h2>Loans</h2>${owing}` : ''}<details data-known="loans" ${opened.has('loans') ? 'open' : ''}><summary>${say.LOANS.title}</summary>${offers}<p class="known">${say.LOANS.late}</p></details></section>`;
}

function programHtml() {
  const { task, changes, yesterday } = program,
    raised = program.fundraiserIsSoon ? RULES.fundraiser / 2 : RULES.fundraiser;
  const now = task
    ? `<section class="task"><h2>${escapeHtml(say.PANEL.doing[task.kind](task.applicant?.name ?? task.resident?.name))}</h2><div class="bar"><i id="progress"></i></div><p>${plural(program.daysLeft(), 'day')} left</p>${choice('stop', 'Stop', 'loses the time spent', false)}</section>`
    : '';
  const actions = [
    choice(
      'fundraiser',
      'Run a fundraiser',
      `${plural(TASK_DAYS.fundraiser, 'day')}, brings ${dollars(raised)}`,
      task,
    ),
    choice(
      'feed',
      'Fill the bowls yourself',
      `${plural(TASK_DAYS.feed, 'day')}`,
      task || program.stock < 1,
    ),
    choice('watch', 'Check on cats yourself', plural(TASK_DAYS.watch, 'day'), task),
    choice(
      'trap',
      'Trap cats yourself',
      program.traps.places.some(({ spot }) => spot)
        ? plural(TASK_DAYS.trap, 'day')
        : say.STREET.noTrapsOut,
      task || !program.traps.places.some(({ spot }) => spot),
    ),
  ];
  if (program.visitDay === colony.today())
    actions.unshift(
      choice('inspector', 'Show the inspector round', plural(TASK_DAYS.inspector, 'day'), task),
    );
  if (!program.askedCouncil)
    actions.push(
      choice(
        'council',
        `Ask the city for ${dollars(RULES.councilMoney)}`,
        `${say.signed(RULES.councilPrice)} confidence`,
        false,
      ) + `<p class="known">${say.PANEL.strings(RULES.councilStrings)}</p>`,
    );
  const reasons = changes
    .slice(0, 5)
    .map(
      ({ day, amount, reason }) =>
        `<li><b>${say.signed(amount)}</b><span>${say.cap(reason)} (day ${day})</span></li>`,
    );
  const { food, wages, clinic, donations, loans, other } = yesterday,
    money = [
      ['Donations', donations],
      ['Grants, fundraisers and hiring', other],
      ['Loans', loans],
      ['Wages', -wages],
      ['Food', -food],
      ['Neutering', -clinic],
    ].filter(([, amount]) => Math.round(amount));
  const visit =
    program.visitDay > colony.today()
      ? `<p>${say.PROGRAM.inspectorComing(program.visitDay)}</p>`
      : '';
  return `${now}<section><h2>${task ? 'Your time after this' : say.PANEL.idle}</h2>${visit}${actions.join('')}</section>${foodHtml()}${bowlsHtml()}${trapsHtml()}${neighborsHtml()}${loansHtml()}${
    money.length
      ? `<section><h2>Money yesterday</h2><ul class="ledger">${money.map(([label, amount]) => `<li><span>${label}</span><b>${amount < 0 ? '−' : '+'}${dollars(Math.abs(amount) + 0.5)}</b></li>`).join('')}</ul></section>`
      : ''
  }${
    reasons.length
      ? `<section><h2>What the city noticed</h2><ul class="changes">${reasons.join('')}</ul></section>`
      : ''
  }`;
}

// what the buttons in the Program and Office panels do
const actions = {
  interview: ({ applicant }) => program.begin('interview', applicant),
  hire: ({ applicant }) => program.hire(applicant),
  dismiss: ({ applicant }) => program.dismissApplicant(applicant),
  letGo: ({ employee }) => program.letGo(employee),
  from: ({ employee, by }) => program.setHours(employee, employee.from + by, employee.hours),
  hours: ({ employee, by }) => program.setHours(employee, employee.from, employee.hours + by),
  raise: ({ employee, job }) => program.raiseJob(employee, job),
  trapping: ({ employee }) => program.toggleTrapping(employee),
  talk: ({ resident }) => program.begin('talk', undefined, resident),
  place: ({ trap }) => place({ trap }),
  store: ({ trap }) => program.traps.put(trap, null),
  bowl: () => place({ bowl: null }),
  portion: ({ by }) => program.setPortion(program.portion + by * RULES.portionStep),
  order: ({ bags }) => program.orderFood(bags),
  borrow: ({ lender, amount }) => program.borrow(lender, amount),
  repay: ({ loan }) => program.repay(loan),
  council: () => program.askCouncil(),
  stop: () => program.cancel(),
};
function press(event) {
  const button = event.target.closest('button');
  if (!button || over) return;
  const {
    do: action,
    applicant,
    employee,
    by,
    bags,
    job,
    loan,
    lender,
    amount,
    trap,
    resident,
  } = button.dataset;
  if (actions[action])
    actions[action]({
      applicant: program.applicants[Number(applicant)],
      employee: program.staff[Number(employee)],
      by: Number(by),
      bags: Number(bags),
      loan: program.loans.open[Number(loan)],
      trap: program.traps.places[Number(trap)],
      resident: program.neighbors.residents[Number(resident)],
      lender,
      amount: Number(amount),
      job,
    });
  else program.begin(action);
  tellNews();
  if (program.dismissed) return finish(say.CLOSING.dismissed);
  showPanels();
}
$('program').addEventListener('click', press);
$('office').addEventListener('click', press);

function showTab(name) {
  for (const id of ['program', 'office', 'cat']) $(id).hidden = id !== name;
  $('programTab').setAttribute('aria-selected', String(name === 'program'));
  $('officeTab').setAttribute('aria-selected', String(name === 'office'));
  $('catsTab').setAttribute('aria-selected', String(name === 'cat'));
}
$('programTab').onclick = () => showTab('program');
$('officeTab').onclick = $('officeSign').onclick = () => showTab('office');
$('catsTab').onclick = () => showTab('cat');

let shownProgram = '',
  shownOffice = '';
function showProgram() {
  const confidence = Math.round(program.confidence);
  $('confidence').textContent = confidence;
  $('confidenceBar').setAttribute('aria-valuenow', confidence);
  $('confidenceBar').firstChild.style.width = `${confidence}%`;
  $('money').textContent = dollars(program.money);
  shownProgram = put($('program'), programHtml(), shownProgram);
  shownOffice = put($('office'), officeHtml(), shownOffice);
  // what people are doing changes too often to rebuild the panel for it
  program.staff.forEach((employee, i) => {
    const cat = employee.doing?.cat,
      text = say.staffDoing(employee, program.attendance(employee), cat && stories.nameOf(cat.id)),
      line = document.querySelector(`[data-doing="${i}"]`);
    if (line.textContent !== text) line.textContent = text;
  });
  const waiting = program.applicants.length;
  $('waiting').hidden = !waiting;
  $('waiting').textContent = waiting;
  $('waiting').title =
    `${plural(waiting, 'person').replace('persons', 'people')} would like to work here`;
  $('idle').hidden = Boolean(program.task) || over;
  $('idle').textContent = say.PANEL.idle;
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
    stories.follow(stories.followed === viewed ? null : viewed);
    showPanels();
  } else if (button.dataset.cat) view(stories.lifeOf(Number(button.dataset.cat)));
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
  place(null);
  setRunning(false);
  showPanels();
  openCard(
    `<h2>${escapeHtml(title)}</h2><p>${escapeHtml(text)}</p><button class="main" type="button" autofocus>${say.AGAIN.newPeople}</button> <button type="button" data-same>${say.AGAIN.samePeople}</button>`,
    button => start('same' in button.dataset),
  );
}

function start(samePeople) {
  if (!samePeople) people = newPeople();
  over = false;
  viewed = null;
  colony.startColony(SEED);
  stories = createStories(SEED);
  program = createProgram(SEED, { people, balanced });
  $('notes').replaceChildren();
  opened.clear();
  place(null);
  showTab('program');
  resize();
  setSpeed(1);
  showPanels();
  openCard(
    `<h2>${say.OPENING.title}</h2>${say.OPENING.paragraphs.map(text => `<p>${text}</p>`).join('')}${samePeople ? '' : `<label class="rule"><input type="checkbox" id="balanced" ${balanced ? 'checked' : ''}><span><b>${say.OPENING.balanced}</b>${say.OPENING.balancedMeans}</span></label>`}<button class="main" type="button" autofocus>${say.OPENING.begin}</button>`,
    // still paused: the player presses Play
    () => {
      if (samePeople || $('balanced').checked === balanced) return;
      balanced = !balanced;
      program = createProgram(SEED, { people, balanced }); // nothing has happened yet
      showPanels();
    },
  );
}

$('pause').onclick = () => setRunning(!running);
for (const button of document.querySelectorAll('[data-speed]'))
  button.onclick = () => {
    setSpeed(Number(button.dataset.speed));
    setRunning(true);
  };
addEventListener('keydown', event => {
  if (event.code === 'Escape' && placing) place(null);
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

start(false);
requestAnimationFrame(frame);
