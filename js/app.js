import { WARDS, PLANNED } from './wards/index.js';
import { h, svg, rich } from './dom.js';
import { machine, csavar, mug, DEFS } from './machines.js';
import { buildStep } from './steps.js';
import {
  newState, clean, visit, wardOpen, healedIn, heal, dueIds, review, dayOf, toCode, fromCode, merge, NEEDED_TO_OPEN,
} from './engine.js';

const KEY = 'gepkorhaz';
const REVIEWS_PER_ROUND = 3;
const MISSES_BEFORE_SOLUTION = 2;
const app = document.querySelector('#app');
const today = () => dayOf(new Date());

// ---------- saved progress ----------
let canSave = true;
function load() {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY))) ?? newState();
  } catch {
    return newState();
  }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); canSave = true; } catch { canSave = false; }
}
let state = load();
// another open tab may have moved on; take its progress instead of overwriting it
addEventListener('storage', e => { if (e.key === KEY) state = load(); });

const PATIENTS = WARDS.flatMap(w => w.patients.map(p => ({ ...p, ward: w })));
const patient = id => PATIENTS.find(p => p.id === id);
const isOpen = p => wardOpen(WARDS, state, WARDS.indexOf(p.ward));
const waiting = () => PATIENTS.filter(p => isOpen(p) && !state.healed[p.id]);
// a started patient comes first, then the next one in order
const nextPatient = () => waiting().find(p => state.steps[p.id]) ?? waiting()[0];
const due = () => dueIds(state, today()).filter(patient);

const go = hash => { location.hash = hash; };
const link = (href, cls, ...kids) => h('a', { href, class: cls }, ...kids);

function applyTheme() {
  const night = state.theme ? state.theme === 'night' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = night ? 'night' : 'day';
  document.querySelector('meta[name=theme-color]').content = night ? '#14262c' : '#b9d3bd';
  return night;
}

// ---------- hospital ----------
function bed(p, open) {
  const healed = state.healed[p.id];
  const started = state.steps[p.id] > 0;
  const status = healed ? 'gyógyult' : !open ? 'még nem fogadjuk' : started ? 'kezelés alatt' : 'vár rád';
  const inside = [
    svg(machine(p.kind, healed ? 'happy' : 'sick'), 'guest'),
    !healed && h('span', { class: 'blanket' }),
    h('b', {}, p.name), h('small', {}, status),
  ];
  const cls = `bed ${healed ? 'healed' : open ? 'sick' : 'closed'}`;
  return open ? link(`#/beteg/${p.id}`, cls, inside) : h('div', { class: cls }, inside);
}

function floor(ward, i) {
  const open = wardOpen(WARDS, state, i);
  const left = i ? NEEDED_TO_OPEN - healedIn(state, WARDS[i - 1]) : 0;
  return h('section', { class: `floor ${open ? '' : 'dark'}`, id: `w-${ward.id}` },
    h('header', {},
      h('span', { class: 'plate' }, String(ward.chapter)),
      h('h2', {}, ward.name, h('small', {}, open ? ward.topic : `Kinyit, ha meggyógyul még ${left} gép itt: ${WARDS[i - 1].name}`))),
    h('div', { class: 'beds' }, ward.patients.map(p => bed(p, open))));
}

function dock() {
  const p = nextPatient();
  const rounds = due().length;
  return h('div', { class: 'dock' },
    rounds > 0 && link('#/vizit', 'btn second', `Vizit: ${Math.min(rounds, REVIEWS_PER_ROUND)} gyors kérdés`),
    p ? link(`#/beteg/${p.id}`, 'btn', state.steps[p.id] ? 'Folytatás: ' : 'Következő: ', rounds ? p.name : `${p.name}, ${p.what}`)
      : h('p', {}, 'Minden gép meggyógyult. A következő osztály most épül.'));
}

function hospital() {
  const current = nextPatient()?.ward ?? WARDS.at(-1);
  const page = h('main', { class: 'hospital' },
    h('div', { class: 'roof' }, h('h1', {}, 'Gépkórház')),
    [...PLANNED].reverse().map(w => h('section', { class: 'floor planned' },
      h('header', {}, h('span', { class: 'plate' }, String(w.chapter)), h('h2', {}, w.name, h('small', {}, `Épül. ${w.topic}`))))),
    WARDS.map(floor).reverse(),
    h('div', { class: 'ground' }, svg(csavar), h('p', {}, greeting())));
  show('korhaz', page, dock());
  page.querySelector(`#w-${current.id}`).scrollIntoView({ block: 'center' });
}

function greeting() {
  const healed = Object.keys(state.healed).length;
  const before = state.days.filter(d => d < today()).at(-1);
  if (!canSave) return 'Ez a böngésző nem engedi a mentést. Privát ablakban vagy?';
  if (!healed) return `Szia, ${state.name}! Csavar vagyok, az ügyeletes. Ma elég egyetlen gép is.`;
  const away = before ? Math.round((new Date(today()) - new Date(before)) / 864e5) : 0;
  if (away > 6) return `Szia, ${state.name}! Minden úgy van, ahogy hagytad. Kezdd egy gyors vizittel.`;
  return `Szia, ${state.name}! Eddig ${healed} gép gyógyult meg nálad.`;
}

// ---------- treatment ----------
function pulse(total, done) {
  const w = 60;
  const beat = i => (i < done ? `l16 0 l5 -5 l5 5 l4 0 l4 7 l6 -24 l6 29 l4 -12 l10 0` : `l${w} 0`);
  const draw = (from, to, cls) => `<path class="${cls}" d="M${from * w} 24 ${Array.from({ length: to - from }, (_, i) => beat(from + i)).join(' ')}"/>`;
  const el = svg(`<svg viewBox="0 0 ${total * w} 40" preserveAspectRatio="none">${draw(0, done, 'alive')}${done < total ? draw(done, total, 'flat') : ''}</svg>`, 'pulse');
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', `${done} lépés kész a ${total}-ből`);
  return el;
}

// Shows one step and resolves with the number of misses once it is solved.
function playStep(p, step, { total, done, label }) {
  return new Promise(resolve => {
    let misses = 0;
    let solved = false;
    let busy = false;
    const box = h('div', { class: 'work' });
    const feedback = h('div', { class: 'feedback', role: 'status' });
    const main = h('button', { class: 'btn', type: 'button', id: 'main' });
    const help = h('button', { class: 'btn second help', type: 'button' }, svg(csavar), h('span', {}, 'Csavar súg'));
    const mood = svg(machine(p.kind, 'sick'), 'portrait');

    const say = (cls, ...kids) => {
      feedback.className = `feedback ${cls}`;
      feedback.replaceChildren(...kids.flat().filter(Boolean));
      feedback.scrollIntoView({ block: 'nearest' });
    };
    const io = {
      ready: ok => { if (!solved) main.disabled = !ok; },
      note: text => say('note', h('p', {}, text)),
      press: () => main.click(),
      miss(text, ...extra) {
        misses++;
        say('miss', h('p', {}, rich(text)), extra);
        if (misses >= MISSES_BEFORE_SOLUTION && control.solve) help.lastChild.textContent = 'Mutasd meg';
      },
      good(extra) {
        solved = true;
        if (step.t === 'info') return resolve(0);
        mood.innerHTML = machine(p.kind, 'happy');
        say('good', h('p', {}, h('strong', {}, misses ? 'Megvan! ' : 'Elsőre! '), rich(step.why)), extra);
        box.classList.add('done');
        help.hidden = true;
        main.hidden = false;
        main.disabled = false;
        main.textContent = 'Tovább';
        main.focus({ preventScroll: true });
      },
    };
    const page = h('main', { class: 'room' },
      h('div', { class: 'monitor-bar' }, link('#/', 'back', '‹ Kórház'), pulse(total, done)),
      h('div', { class: 'case' }, mood, h('div', { class: 'ask' }, h('small', {}, label), h('p', {}, rich(step.say)))),
      box, feedback);
    show('room', page, h('div', { class: 'dock' }, step.hint && help, main));
    const control = buildStep(step, box, io);
    if (control.primary) main.textContent = control.primary;
    else main.hidden = true;
    main.addEventListener('click', async () => {
      if (solved) return resolve(misses);
      if (busy) return;
      busy = true;
      try { await control.run(); } finally { busy = false; }
    });
    help.addEventListener('click', () => {
      if (misses >= MISSES_BEFORE_SOLUTION && control.solve) {
        control.solve();
        say('note', h('p', {}, control.primary ? 'Így néz ki. Olvasd végig, aztán indítsd el te.' : 'Kiemeltem. Nézd meg, miért az, aztán bökj rá.'));
      } else say('note', h('p', {}, rich(step.hint)));
    });
  });
}

// Each page gets a ticket, so a treatment she left cannot draw over the page she is on.
let ticket = 0;

async function treat(id) {
  const p = patient(id);
  if (!p || !isOpen(p)) return go('#/');
  const mine = ++ticket;
  const replay = Boolean(state.healed[id]);
  let at = replay ? 0 : Math.min(state.steps[id] ?? 0, p.steps.length - 1);
  if (at === 0) {
    await admission(p, replay);
    if (mine !== ticket) return;
  }
  for (; at < p.steps.length; at++) {
    const misses = await playStep(p, p.steps[at], { total: p.steps.length, done: at, label: `${p.name}, ${p.what}` });
    if (mine !== ticket) return;
    if (misses) state.tries[id] = (state.tries[id] ?? 0) + misses;
    if (!replay) state.steps[id] = at + 1;
    save();
  }
  const before = WARDS.map((_, i) => wardOpen(WARDS, state, i));
  heal(state, id, today());
  save();
  discharged(p, replay ? null : WARDS.find((_, i) => !before[i] && wardOpen(WARDS, state, i)), replay);
}

function admission(p, replay) {
  return new Promise(resolve => {
    show('room', h('main', { class: 'admission' },
      link('#/', 'back', '‹ Kórház'),
      h('div', { class: 'bigbed' }, svg(machine(p.kind, replay ? 'happy' : 'sick'), 'guest'), !replay && h('span', { class: 'blanket' })),
      h('div', { class: 'chart' }, h('h1', {}, p.name, h('small', {}, p.what)), h('p', { class: 'speech' }, `„${p.complaint}”`),
        p === p.ward.patients[0] || healedIn(state, p.ward) === 0 ? h('p', {}, p.ward.intro) : null)),
    h('div', { class: 'dock' }, h('button', { class: 'btn', type: 'button', onclick: resolve }, replay ? 'Újra megnézem' : 'Megvizsgálom')));
  });
}

const pocketCard = c => h('article', { class: 'card' },
  h('h3', {}, c.term), h('p', { class: 'langs' }, `angolul: ${c.en} · németül: ${c.de}`), h('p', {}, rich(c.text)), c.code && h('pre', {}, c.code));

function discharged(p, opened, replay) {
  const wardDone = !replay && healedIn(state, p.ward) === p.ward.patients.length;
  const next = nextPatient();
  show('room', h('main', { class: 'admission healed' },
    h('div', { class: 'bigbed' }, svg(machine(p.kind, 'happy'), 'guest')),
    h('div', { class: 'chart' }, h('h1', {}, p.name, h('small', {}, p.what)), h('p', { class: 'speech' }, `„${p.cured}”`),
      h('p', { class: 'stamp' }, 'Gyógyult')),
    h('section', {}, h('h2', {}, 'Bekerült a zsebkönyvedbe'), pocketCard(p.card)),
    opened && h('p', { class: 'news' }, `Kinyitott egy új osztály: ${opened.name}.`),
    wardDone && h('section', { class: 'job' }, h('h2', {}, `${p.ward.name}: mindenki gyógyult`), h('p', {}, p.ward.job.text),
      h('p', {}, h('strong', {}, 'Így mondhatod el egy interjún: '), `„${p.ward.job.say}”`))),
  h('div', { class: 'dock' }, link('#/', 'btn second', 'Kész mára'),
    next && link(`#/beteg/${next.id}`, 'btn', `Következő: ${next.name}`)));
}

// ---------- daily round: old patients come back before she forgets them ----------
async function round() {
  const mine = ++ticket;
  const ids = due().slice(0, REVIEWS_PER_ROUND);
  if (!ids.length) return go('#/');
  for (const [i, id] of ids.entries()) {
    const p = patient(id);
    const pool = p.steps.filter(s => s.t !== 'info');
    const step = pool[Math.floor(Math.random() * pool.length)];
    const misses = await playStep(p, step, { total: ids.length, done: i, label: `Vizit: ${p.name}, ${p.what}` });
    if (mine !== ticket) return;
    review(state, id, misses === 0, today());
    save();
  }
  show('room', h('main', { class: 'admission healed' },
    h('div', { class: 'bigbed trio' }, ids.map(id => svg(machine(patient(id).kind, 'happy'), 'guest'))),
    h('div', { class: 'chart' }, h('h1', {}, 'Vizit kész'), h('p', {}, 'Ami elsőre ment, azt ritkábban kérdezem. Ami nehezebb volt, holnap visszajön. Ettől marad meg.'))),
  dock());
}

// ---------- pocket book ----------
function pocketBook() {
  const known = PATIENTS.filter(p => state.healed[p.id]);
  show('zsebkonyv', h('main', { class: 'paper' },
    h('h1', {}, 'Zsebkönyv'),
    known.length ? h('p', {}, 'Minden meggyógyított gép hagyott itt egy szót. Írd mellé a sajátodat.')
      : h('p', {}, 'Még üres. Az első meggyógyított gép után itt lesz az első lap.'),
    h('div', { class: 'cards' }, known.map(p => {
      const area = h('textarea', { id: `note-${p.id}`, rows: 2, placeholder: 'A saját szavaimmal…', 'aria-label': `Jegyzet: ${p.card.term}` });
      area.value = state.notes[p.id]?.text ?? '';
      area.addEventListener('input', () => { state.notes[p.id] = { text: area.value, at: Date.now() }; save(); });
      const card = pocketCard(p.card);
      card.prepend(link(`#/beteg/${p.id}`, 'again', svg(machine(p.kind, 'happy')), h('span', {}, `${p.name} újra`)));
      card.append(area);
      return card;
    }))));
}

// ---------- staff room ----------
function staffRoom() {
  const hard = Object.entries(state.tries).filter(([id]) => patient(id)).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const code = h('textarea', { id: 'mycode', readonly: true, rows: 3, 'aria-label': 'Az átviteli kódom', onfocus: e => e.target.select() });
  code.value = toCode(state);
  const paste = h('textarea', { id: 'paste', rows: 3, autocomplete: 'off' });
  const result = h('p', { role: 'status' });
  const night = document.documentElement.dataset.theme === 'night';
  show('szoba', h('main', { class: 'paper' },
    h('h1', {}, 'Nővérszoba'),
    h('section', {}, h('h2', {}, `${state.days.length} bögre a polcon`),
      h('div', { class: 'shelf' }, state.days.slice(-60).map((_, i) => svg(mug(i)))),
      h('p', {}, 'Minden nap, amikor benéztél, kapott egy bögrét. Innen egy sem tűnik el, akkor sem, ha két hétig a babáé minden perc.')),
    h('section', {}, h('h2', {}, 'Vidd el a heti órára'),
      hard.length ? h('ul', {}, hard.map(([id, n]) => h('li', {}, link(`#/beteg/${id}`, '', `${patient(id).name}: ${patient(id).card.term}`), ` (${n} próba)`)))
        : h('p', {}, 'Ha valamin sokat gondolkodsz, itt megjelenik. Jó téma a tanároddal.')),
    h('section', {}, h('h2', {}, 'Fény'),
      h('button', { class: 'btn second', type: 'button', onclick: () => { state.theme = night ? 'day' : 'night'; save(); applyTheme(); staffRoom(); } }, night ? 'Felkapcsolom a villanyt' : 'Éjszakai fény')),
    h('section', {}, h('h2', {}, 'Telefonról laptopra, és vissza'),
      h('label', { for: 'mycode' }, 'Másold ki ezt a kódot, és küldd el magadnak:'), code,
      h('button', { class: 'btn second', type: 'button', onclick: async e => {
        code.select();
        try { await navigator.clipboard.writeText(code.value); } catch { document.execCommand('copy'); }
        e.target.textContent = 'Kimásolva';
      } }, 'Kód másolása'),
      h('label', { for: 'paste' }, 'A másik gépen ide illeszd be. Semmi nem vész el, a kettő összeadódik:'), paste,
      h('button', { class: 'btn second', type: 'button', onclick: () => {
        const other = fromCode(paste.value);
        if (!other) { result.textContent = 'Ezt a kódot nem tudom elolvasni. Biztosan az egészet kimásoltad?'; return; }
        state = merge(state, other);
        save();
        staffRoom();
        document.querySelector('#paste').nextElementSibling.nextElementSibling.textContent = 'Kész, betöltöttem.';
      } }, 'Betöltés'), result)));
}

// ---------- first visit ----------
function welcome() {
  const input = h('input', { id: 'name', maxlength: 30, autocomplete: 'given-name', required: true });
  show('welcome', h('main', { class: 'poster' },
    h('div', { class: 'roof' }, h('h1', {}, 'Gépkórház')),
    h('div', { class: 'facade' }, ['kettle', 'alarm', 'tv', 'washer', 'traffic', 'telephone'].map((k, i) => h('span', { class: 'window' }, svg(machine(k, i % 3 ? 'sick' : 'ok'))))),
    h('form', { class: 'chart', onsubmit: e => {
      e.preventDefault();
      state.name = input.value.trim();
      if (!state.name) return;
      visit(state, today());
      save();
      render();
    } },
      h('p', {}, 'Elromlott gépek kórháza. A betegségük neve: hibás kód. A röntgenen látszik, mi bajuk, és te meg tudod gyógyítani őket.'),
      h('p', {}, 'Egy gép 2-4 perc. Hang nincs, határidő nincs, és minden lépés után ment.'),
      h('label', { for: 'name' }, 'Mi kerüljön a névtábládra?'), input,
      h('button', { class: 'btn' }, 'Kezdem a műszakot'))));
}

// ---------- shell ----------
function show(view, page, bottom) {
  const nav = ['korhaz', 'zsebkonyv', 'szoba'].includes(view) && h('nav', { 'aria-label': 'Menü' },
    [['korhaz', '#/', 'Kórház'], ['zsebkonyv', '#/zsebkonyv', 'Zsebkönyv'], ['szoba', '#/szoba', 'Nővérszoba']]
      .map(([v, href, label]) => h('a', { href, 'aria-current': v === view ? 'page' : null }, label)));
  const foot = (bottom || nav) && h('div', { class: 'foot' }, bottom, nav);
  app.className = `view-${view}`;
  app.replaceChildren(...[page, foot].filter(Boolean));
  scrollTo(0, 0);
}

function render() {
  ticket++;
  applyTheme();
  if (!state.name) return welcome();
  visit(state, today());
  save();
  const [, page, id] = location.hash.split('/');
  if (page === 'beteg') return treat(id);
  if (page === 'vizit') return round();
  if (page === 'zsebkonyv') return pocketBook();
  if (page === 'szoba') return staffRoom();
  return hospital();
}

document.body.insertAdjacentHTML('afterbegin', DEFS);
addEventListener('hashchange', render);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
render();
navigator.serviceWorker?.register('sw.js').catch(() => { /* offline play is a bonus, the game works without it */ });
navigator.storage?.persist?.();
