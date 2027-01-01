// Game rules with no DOM: progress, spaced repetition, answer checks, the cart simulator.
export const NEEDED_TO_OPEN = 3;
const GAPS = [1, 3, 7, 16, 35, 90];

// ---------- dates (local calendar days, 'YYYY-MM-DD') ----------
export function dayOf(date) {
  const p = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}
export function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  return dayOf(new Date(y, m - 1, d + n));
}

// ---------- progress ----------
export function newState() {
  return { v: 1, name: '', theme: '', steps: {}, healed: {}, tries: {}, notes: {}, days: [] };
}
export function visit(state, today) {
  if (!state.days.includes(today)) state.days.push(today);
}
export const healedIn = (state, ward) => ward.patients.filter(p => state.healed[p.id]).length;
export function wardOpen(wards, state, i) {
  return i === 0 || healedIn(state, wards[i - 1]) >= NEEDED_TO_OPEN;
}
export function heal(state, id, today) {
  delete state.steps[id];
  if (!state.healed[id]) state.healed[id] = { box: 0, due: addDays(today, GAPS[0]), at: today };
}
export function dueIds(state, today) {
  return Object.keys(state.healed)
    .filter(id => state.healed[id].due <= today)
    .sort((a, b) => state.healed[a].due.localeCompare(state.healed[b].due));
}
export function review(state, id, ok, today) {
  const box = ok ? Math.min(state.healed[id].box + 1, GAPS.length - 1) : 0;
  state.healed[id] = { box, due: addDays(today, GAPS[box]), at: today };
}

// ---------- moving progress between phone and laptop ----------
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const DAY = /^\d{4}-\d{2}-\d{2}$/;

// Keeps only well-formed data, so a broken or foreign code can never damage saved progress.
export function clean(raw) {
  if (!isObject(raw) || raw.v !== 1) return null;
  const s = newState();
  const copy = (key, valid) => {
    if (!isObject(raw[key])) return;
    for (const [id, v] of Object.entries(raw[key])) if (/^[a-z0-9-]+$/.test(id) && valid(v)) s[key][id] = v;
  };
  if (typeof raw.name === 'string') s.name = raw.name.slice(0, 30);
  if (['day', 'night'].includes(raw.theme)) s.theme = raw.theme;
  copy('steps', v => Number.isInteger(v) && v >= 0);
  copy('tries', v => Number.isInteger(v) && v >= 0);
  copy('healed', v => isObject(v) && Number.isInteger(v.box) && v.box >= 0 && v.box < GAPS.length && DAY.test(v.due) && DAY.test(v.at));
  copy('notes', v => isObject(v) && typeof v.text === 'string' && Number.isFinite(v.at));
  if (Array.isArray(raw.days)) s.days = [...new Set(raw.days.filter(d => typeof d === 'string' && DAY.test(d)))].sort();
  return s;
}
export function toCode(state) {
  return btoa(Array.from(new TextEncoder().encode(JSON.stringify(state)), b => String.fromCharCode(b)).join(''));
}
export function fromCode(code) {
  try {
    const bytes = Uint8Array.from(atob(code.replace(/\s/g, '')), c => c.charCodeAt(0));
    return clean(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}
// Merges instead of overwriting: loading a code never loses work from either device.
export function merge(mine, other) {
  const s = structuredClone(mine);
  s.name ||= other.name;
  for (const [id, h] of Object.entries(other.healed)) if (!s.healed[id] || h.at > s.healed[id].at) s.healed[id] = h;
  for (const [id, n] of Object.entries(other.steps)) s.steps[id] = Math.max(n, s.steps[id] ?? 0);
  for (const id of Object.keys(s.healed)) delete s.steps[id];
  for (const [id, n] of Object.entries(other.tries)) s.tries[id] = Math.max(n, s.tries[id] ?? 0);
  for (const [id, n] of Object.entries(other.notes)) if (!s.notes[id] || n.at > s.notes[id].at) s.notes[id] = n;
  s.days = [...new Set([...s.days, ...other.days])].sort();
  return s;
}

// ---------- answers ----------
export function parseFill(code) {
  const parts = code.split(/\[\[(.+?)\]\]/s);
  return { text: parts.filter((_, i) => i % 2 === 0), answers: parts.filter((_, i) => i % 2 === 1) };
}
export const assemble = (text, chosen) => text.map((t, i) => t + (chosen[i] ?? '')).join('');

// A different program that prints the right thing is also right.
export async function checkBuilt(step, code, expected, run) {
  if (code === expected) return { ok: true };
  if (step.out === undefined) return { ok: false };
  const result = await run(code);
  return { ok: !result.error && result.out === step.out, ...result };
}
export async function checkTyped(step, code, run) {
  const bare = code.replace(/\/\/.*$/gm, '');
  const result = step.lang === 'html' ? { out: '', error: null } : await run(code);
  if (result.error) return { ok: false, ...result };
  for (const [pattern, message] of step.must ?? []) {
    if (!new RegExp(pattern, 's').test(bare)) return { ok: false, message, ...result };
  }
  return { ok: step.want === undefined || result.out === step.want, ...result };
}

// ---------- cart ----------
export const MOVES = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] };

// Commands: R L U D move one cell, G gives medicine, 'wR:D' = "if there is a wall on the right, go down".
export function drive(map, program, repeat = 1) {
  const cell = (x, y) => map[y]?.[x] ?? '#';
  let x, y;
  map.forEach((row, ry) => { const rx = row.indexOf('S'); if (rx >= 0) [x, y] = [rx, ry]; });
  const beds = map.join('').split('B').length - 1;
  const served = [];
  const frames = [{ x, y, served: [], at: -1 }];
  for (let r = 0; r < repeat; r++) {
    for (let i = 0; i < program.length; i++) {
      let cmd = program[i];
      if (cmd[0] === 'w') {
        const [dx, dy] = MOVES[cmd[1]];
        cmd = cell(x + dx, y + dy) === '#' ? cmd.slice(3) : null;
      }
      let fail = null;
      if (cmd === 'G') {
        const key = `${x},${y}`;
        if (cell(x, y) !== 'B') fail = 'nobed';
        else if (served.includes(key)) fail = 'twice';
        else served.push(key);
      } else if (cmd) {
        const [dx, dy] = MOVES[cmd];
        if (cell(x + dx, y + dy) === '#') fail = 'wall';
        else { x += dx; y += dy; }
      }
      frames.push({ x, y, served: [...served], at: i, fail });
      if (fail) return { ok: false, fail, frames };
    }
  }
  const ok = served.length === beds;
  return { ok, fail: ok ? null : 'missed', frames };
}
