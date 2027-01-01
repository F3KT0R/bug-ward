// One builder per exercise type. Each returns { primary, run, solve } and calls io.good / io.miss.
import { parseFill, assemble, checkBuilt, checkTyped, drive } from './engine.js';
import { instrument, explainError } from './sandbox.js';
import { h, rich, shuffle, film, previewFrame } from './dom.js';
import { machine } from './machines.js';

const RUN_LIMIT_MS = 1500;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const wait = ms => new Promise(r => setTimeout(r, ms));

// Runs her code in a worker, so an endless loop can be stopped without freezing the page.
export function runCode(code) {
  return new Promise(resolve => {
    const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    let timer;
    const done = result => { clearTimeout(timer); worker.terminate(); resolve(result); };
    worker.onerror = () => done({ out: '', watched: [], error: 'WORKER' });
    worker.onmessage = e => {
      if (e.data !== 'ready') return done(e.data);
      timer = setTimeout(() => done({ out: '', watched: [], error: 'TIMEOUT' }), RUN_LIMIT_MS);
      worker.postMessage(code);
    };
  });
}

const printed = (out, error) => h('div', { class: 'printed' },
  h('span', {}, error ? 'A gép megállt' : 'A gép ezt mondta'),
  h('pre', {}, error ? error.replace('TIMEOUT', 'Túl sokáig futott').replace(/.*TOO_MANY_LINES/, 'Túl sok sort írt ki') : out || '(semmit)'));

function explainMiss(result, step) {
  if (result.error) return [explainError(result.error), printed('', result.error)];
  if (result.message) return [result.message, printed(result.out)];
  const expected = step.want ?? step.out;
  if (result.out !== undefined && expected !== undefined) {
    return ['Lefutott, csak mást mondott, mint amit vártunk.', printed(result.out),
      h('div', { class: 'printed wanted' }, h('span', {}, 'Ezt várjuk'), h('pre', {}, expected))];
  }
  return null;
}

const builders = {
  info(step, box, io) {
    if (step.code) box.append(film(step.code, step.lang));
    return { primary: 'Értem', run: () => io.good() };
  },

  pick(step, box, io) {
    if (step.code) box.append(film(step.code, step.lang));
    const options = shuffle([[step.ok], ...step.bad]).map(([label, why]) => {
      const b = h('button', { class: 'option', type: 'button', onclick: () => {
        if (why) { b.disabled = true; b.classList.add('wrong'); return io.miss(why); }
        b.classList.add('right');
        options.forEach(o => { o.disabled = true; });
        io.good();
      } }, rich(label));
      if (!why) b.dataset.ok = '';
      return b;
    });
    box.append(h('div', { class: 'options' }, options));
    return { solve: () => options.find(o => 'ok' in o.dataset).classList.add('glow') };
  },

  fill(step, box, io) {
    const { text, answers } = parseFill(step.code);
    const visual = step.lang === 'html' || step.lang === 'css';
    const chosen = answers.map(() => null); // indexes into tokens
    const tokens = shuffle([...answers, ...step.extra]);
    const preview = visual ? previewFrame() : null;
    const code = film('', step.lang);
    const tray = h('div', { class: 'tray' });
    const values = () => chosen.map(i => (i === null ? null : tokens[i]));

    const draw = () => {
      const nodes = [];
      text.forEach((t, i) => {
        nodes.push(t);
        if (i < answers.length) {
          nodes.push(h('button', {
            type: 'button', class: 'slot', 'aria-label': chosen[i] === null ? `${i + 1}. üres hely` : `${tokens[chosen[i]]}, kivétel`,
            onclick: () => { chosen[i] = null; draw(); },
          }, chosen[i] === null ? '    ' : tokens[chosen[i]]));
        }
      });
      code.querySelector('pre').replaceChildren(...nodes);
      tray.replaceChildren(...tokens.map((t, i) => h('button', {
        type: 'button', class: 'token', disabled: chosen.includes(i),
        onclick: () => { const gap = chosen.indexOf(null); if (gap >= 0) { chosen[gap] = i; draw(); } },
      }, t)));
      const full = !chosen.includes(null);
      io.ready(full);
      if (visual) {
        const built = assemble(text, values().map(v => v ?? ''));
        preview.show(step.lang === 'css' ? `<style>${full ? built : ''}</style>${step.html}` : built);
      }
    };
    box.append(code, tray);
    if (preview) box.append(preview);
    draw();
    return {
      primary: visual ? 'Megnézem' : 'Futtatás',
      async run() {
        const result = await checkBuilt(step, assemble(text, values()), assemble(text, answers), runCode);
        if (result.ok) io.good(step.out !== undefined && printed(step.out));
        else io.miss(...(explainMiss(result, step) ?? ['Ez még nem az. Bökj egy kitöltött helyre, és cseréld ki.']));
      },
      solve() {
        const used = new Set();
        answers.forEach((a, i) => { chosen[i] = tokens.findIndex((t, j) => t === a && !used.has(j)); used.add(chosen[i]); });
        draw();
      },
    };
  },

  order(step, box, io) {
    const pool = shuffle([...step.lines, ...(step.extra ?? [])]);
    let placed = [];
    const program = h('ol', { class: 'program' });
    const tray = h('div', { class: 'tray lines' });
    const draw = () => {
      program.replaceChildren(...placed.map(l => h('li', {}, h('button', {
        type: 'button', 'aria-label': `${l}, kivétel`, onclick: () => { placed = placed.filter(p => p !== l); draw(); },
      }, l))));
      if (!placed.length) program.append(h('li', { class: 'empty' }, 'Bökj lent az első sorra'));
      tray.replaceChildren(...pool.filter(l => !placed.includes(l)).map(l => h('button', {
        type: 'button', class: 'token', onclick: () => { placed.push(l); draw(); },
      }, l)));
      io.ready(placed.length > 1);
    };
    box.append(h('div', { class: `film ${step.lang ?? 'js'}` }, program), tray);
    draw();
    return {
      primary: step.out !== undefined ? 'Futtatás' : 'Kipróbálom',
      async run() {
        const result = await checkBuilt(step, placed.join('\n'), step.lines.join('\n'), runCode);
        if (result.ok) return io.good(step.out !== undefined && printed(step.out));
        const same = placed.findIndex((l, i) => l !== step.lines[i]);
        const good = same < 0 ? placed.length : same;
        io.miss(...(explainMiss(result, step) ?? [
          good === 0 ? 'Már az első sornál elakad. Mi kell legelőször?'
            : good === placed.length ? 'Eddig jó, de még hiányzik valami.'
              : `Az első ${good} sor jó. A következőt nézd meg újra.`]));
      },
      solve() { placed = [...step.lines]; draw(); },
    };
  },

  tap(step, box, io) {
    const found = new Set();
    const holder = h('div', { class: `film ${step.lang ?? 'js'} tappable` });
    const rows = step.code.split('\n').map((l, i) => {
      const row = h('button', { type: 'button', onclick: () => {
        if (!step.bug.includes(i)) { row.classList.add('fine'); row.disabled = true; return io.miss('Ez a sor rendben van. Nézz szét a többi között.'); }
        row.classList.add('bug'); row.disabled = true; found.add(i);
        if (found.size < step.bug.length) return io.note(`Megvan az egyik! Még ${step.bug.length - found.size} van hátra.`);
        rows.forEach(r => { r.disabled = true; });
        io.good(h('div', {}, h('p', {}, 'Így gyógyul meg:'), film(step.fix, step.lang)));
      } }, l || ' ');
      return row;
    });
    holder.append(...rows);
    box.append(holder);
    return { solve: () => step.bug.forEach(i => rows[i].classList.add('glow')) };
  },

  type(step, box, io) {
    const area = h('textarea', {
      id: 'code', class: 'film js', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off',
      'aria-label': 'Kódszerkesztő', rows: Math.max(3, step.sample.split('\n').length + 1),
    });
    area.value = step.start;
    const preview = step.lang === 'html' ? previewFrame() : null;
    const changed = () => {
      // phone keyboards like to insert curly quotes, which break code
      if (/[„“”‘’]/.test(area.value)) {
        const at = area.selectionStart;
        area.value = area.value.replace(/[„“”]/g, '"').replace(/[‘’]/g, "'");
        area.setSelectionRange(at, at);
      }
      io.ready(area.value.trim() !== '');
      preview?.show(area.value);
    };
    area.addEventListener('input', changed);
    const keys = h('div', { class: 'keys', role: 'group', 'aria-label': 'Jelek' },
      ['"', '(', ')', '{', '}', ';', '=', '+', '<', '>', '/', '[', ']'].map(k => h('button', {
        type: 'button', onpointerdown: e => e.preventDefault(),
        onclick: () => { area.setRangeText(k, area.selectionStart, area.selectionEnd, 'end'); changed(); area.focus(); },
      }, k)));
    box.append(area, keys);
    if (preview) box.append(preview);
    changed();
    return {
      primary: preview ? 'Megnézem' : 'Futtatás',
      async run() {
        const result = await checkTyped(step, area.value, runCode);
        if (result.ok) io.good(step.want !== undefined && printed(result.out));
        else io.miss(...(explainMiss(result, step) ?? ['Még nem egészen. Nézd végig soronként.']));
      },
      solve() { area.value = step.sample; changed(); },
    };
  },

  trace(step, box, io) {
    const code = film(step.code, step.lang, true);
    const value = h('b', {}, 'üres');
    const input = h('input', { id: 'trace', autocomplete: 'off', autocapitalize: 'off', enterkeyhint: 'done' });
    const question = h('label', { for: 'trace' });
    let stops = [];
    let at = 0;
    const norm = s => s.replace(/["„”“\s]/g, '').replace(',', '.').toLowerCase();
    const draw = () => {
      code.querySelectorAll('.line').forEach((l, i) => l.classList.toggle('now', i === stops[at]?.line));
      if (at < stops.length) {
        question.replaceChildren(...rich(`**${at + 1}. megálló a ${stops.length}-ből.** Lefutott a kiemelt sor. Mi van most a \`${step.watch}\` dobozban?`));
        input.inputMode = /^-?[\d.]+$/.test(stops[at].value) ? 'decimal' : 'text';
      }
    };
    box.append(code, h('div', { class: 'crate' }, h('span', {}, step.watch), value), question, input);
    input.addEventListener('input', () => io.ready(input.value.trim() !== ''));
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); io.press(); } });
    runCode(instrument(step.code, step.watch, step.at)).then(r => { stops = r.watched; draw(); });
    return {
      primary: 'Beírom',
      async run() {
        if (!stops.length) return;
        if (norm(input.value) !== norm(stops[at].value)) return io.miss('Más van benne. Olvasd fel hangosan a kiemelt sort: mi kerül a dobozba?');
        value.textContent = stops[at].value;
        input.value = '';
        at++;
        io.ready(false);
        if (at === stops.length) { input.remove(); question.remove(); draw(); return io.good(); }
        io.note('Pontosan. Menjünk tovább.');
        draw();
      },
      solve() { if (stops[at]) { input.value = stops[at].value; io.ready(true); } },
    };
  },

  cart(step, box, io) {
    const NAMES = { R: 'jobbra', L: 'balra', U: 'fel', D: 'le', G: 'beadas' };
    const ARROWS = { R: '→', L: '←', U: '↑', D: '↓' };
    const asCode = c => (c[0] === 'w' ? `if (fal.${NAMES[c[1]]}) { kocsi.${NAMES[c[3]]}(); }` : `kocsi.${NAMES[c]}();`);
    const asLabel = c => (c === 'G' ? 'Beadás' : c[0] === 'w' ? `Ha ${ARROWS[c[1]]} fal, akkor ${c[3] === 'G' ? 'beadás' : ARROWS[c[3]]}` : ARROWS[c]);
    const spoken = c => (c[0] === 'w' ? `Ha ${NAMES[c[1]]} fal van, akkor ${NAMES[c[3]]}` : NAMES[c]);
    let program = [];
    let repeat = 1;
    let running = false;
    let setRepeat;

    const boards = step.maps.map(map => {
      const cells = map.flatMap((row, y) => [...row].map((c, x) => h('i', { class: { '#': 'wall', B: 'bed' }[c] ?? 'floor', 'data-xy': `${x},${y}` })));
      const cart = h('div', { class: 'cart' });
      cart.innerHTML = machine('trolley', 'ok');
      const el = h('div', { class: 'board', style: `--w:${map[0].length};--h:${map.length}`, role: 'img', 'aria-label': `Folyosó, ${map.join('').split('B').length - 1} ággyal` }, cells, cart);
      const show = f => {
        cart.style.setProperty('--x', f.x); cart.style.setProperty('--y', f.y);
        cells.forEach(c => c.classList.toggle('served', f.served.includes(c.dataset.xy)));
        el.classList.toggle('bump', f.fail === 'wall');
      };
      show(drive(map, []).frames[0]);
      return { map, el, show };
    });

    const list = h('ol', { class: 'program' });
    const count = h('output', {});
    const pad = h('div', { class: 'pad' }, step.cmds.map(c => h('button', {
      type: 'button', class: c.length > 1 ? 'token wide' : 'token', 'aria-label': spoken(c),
      onclick: () => { if (!running && program.length < step.max) { program.push(c); draw(); } },
    }, asLabel(c))));
    const draw = () => {
      const lines = program.map((c, i) => h('li', {}, h('button', {
        type: 'button', 'aria-label': `${spoken(c)}, törlés`, onclick: () => { if (!running) { program.splice(i, 1); draw(); } },
      }, asCode(c))));
      if (!lines.length) lines.push(h('li', { class: 'empty' }, 'Itt jelenik meg a program'));
      list.replaceChildren(...lines);
      count.textContent = `${program.length} / ${step.max} sor`;
      io.ready(program.length > 0);
    };
    const wrap = h('div', { class: 'film js' });
    if (step.rep) {
      const head = h('span', {});
      const times = h('b', {});
      setRepeat = n => { repeat = Math.min(9, Math.max(1, n)); head.textContent = `for (let i = 1; i <= ${repeat}; i++) {`; times.textContent = `${repeat}×`; };
      setRepeat(1);
      wrap.append(h('pre', {}, head), list, h('pre', {}, '}'));
      pad.append(h('div', { class: 'stepper' },
        h('button', { type: 'button', 'aria-label': 'Kevesebbszer', onclick: () => setRepeat(repeat - 1) }, '−'), h('span', {}, 'Ismételd ', times),
        h('button', { type: 'button', 'aria-label': 'Többször', onclick: () => setRepeat(repeat + 1) }, '+')));
    } else wrap.append(list);
    wrap.append(count);
    box.append(h('div', { class: 'boards' }, boards.map(b => b.el)), pad, wrap);
    draw();

    const WHY = {
      wall: 'Nekiment a falnak. Pont azt tette, amit a kiemelt sor mondott.',
      nobed: 'Itt akart beadni, de itt nincs ágy.',
      twice: 'Ez a beteg már megkapta a gyógyszerét. Kétszer sosem adunk be.',
      missed: 'Lefutott a program, de maradt beteg gyógyszer nélkül.',
    };
    return {
      primary: 'Indulás',
      async run() {
        running = true;
        boards.forEach(b => b.show(drive(b.map, []).frames[0]));
        for (const [n, b] of boards.entries()) {
          const trip = drive(b.map, program, repeat);
          for (const f of trip.frames) {
            if (!box.isConnected) return;
            b.show(f);
            [...list.children].forEach((li, i) => li.classList.toggle('now', i === f.at));
            await wait(reduced.matches ? 60 : 300);
          }
          if (!trip.ok) {
            running = false;
            return io.miss((n ? 'Az első folyosón jó volt, a másodikon nem. ' : '') + WHY[trip.fail]);
          }
        }
        running = false;
        io.good();
      },
      solve() { program = [...step.sol]; if (step.rep) setRepeat(step.rep); draw(); },
    };
  },
};

export const buildStep = (step, box, io) => builders[step.t](step, box, io);
