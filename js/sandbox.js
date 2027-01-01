// Runs a small JS program and returns what it printed. Used inside the worker and by the node tests.
const MAX_LINES = 200;

function show(value, nested = false) {
  if (typeof value === 'string') return nested ? JSON.stringify(value) : value;
  if (Array.isArray(value)) return '[' + value.map(v => show(v, true)).join(', ') + ']';
  if (value && typeof value === 'object') {
    return '{ ' + Object.entries(value).map(([k, v]) => `${k}: ${show(v, true)}`).join(', ') + ' }';
  }
  return String(value);
}

export function exec(code) {
  const lines = [];
  const watched = [];
  const log = (...args) => {
    if (lines.length >= MAX_LINES) throw new Error('TOO_MANY_LINES');
    lines.push(args.map(a => show(a)).join(' '));
  };
  let error = null;
  try {
    new Function('console', '__watch', code)({ log }, (v, line) => watched.push({ line, value: show(v) }));
  } catch (e) {
    error = `${e.name}: ${e.message}`;
  }
  return { out: lines.join('\n'), watched, error };
}

// Adds a probe after the given lines, so a trace step gets its answers from the real program.
export function instrument(code, name, at) {
  return code.split('\n').map((line, i) => (at.includes(i) ? `${line} __watch(${name}, ${i});` : line)).join('\n');
}

const EXPLAIN = [
  [/TOO_MANY_LINES|TIMEOUT/, 'Végtelen ciklus: a program nem tudja, mikor álljon meg. Leállítottam, nincs baj.'],
  [/(\S+) is not defined/, (_, name) => `Nem ismerem ezt a nevet: ${name}. Elírás, vagy hiányzik egy idézőjel?`],
  [/Assignment to constant/, 'Egy const dobozt akartál átírni. Ha változnia kell, let legyen.'],
  [/before initialization/, 'Előbb használtad a dobozt, mint ahogy létrehoztad. Cseréld meg a sorrendet.'],
  [/already been declared/, 'Ez a doboz már létezik. Másodszor már nem kell elé let vagy const.'],
  [/is not a function/, 'Zárójellel hívtál meg valamit, ami nem függvény. Nézd meg, jól írtad-e a nevét.'],
  [/Unexpected end|missing \)|Unexpected token '?[})\]]/, 'Egy zárójel hiányzik, vagy egy felesleges. Számold meg a nyitókat és a zárókat.'],
  [/Invalid or unexpected token/, 'Egy idézőjel nincs lezárva, vagy magyar idézőjel került a kódba.'],
  [/SyntaxError/, 'A gép nem tudja elolvasni ezt a sort. Hiányzik egy jel, vagy van egy felesleges.'],
];

export function explainError(error) {
  for (const [pattern, text] of EXPLAIN) {
    const match = error.match(pattern);
    if (match) return typeof text === 'function' ? text(...match) : text;
  }
  return 'A program megállt. Olvasd el az üzenetet: a gép segíteni akar.';
}
