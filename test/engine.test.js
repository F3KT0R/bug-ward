import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import * as E from '../js/engine.js';
import { exec, explainError, instrument } from '../js/sandbox.js';
import { WARDS, PLANNED } from '../js/wards/index.js';
import { KINDS } from '../js/machine-kinds.js';
import { MACHINE_KINDS_DRAWN, machine } from '../js/machines.js';

const DAY = '2027-01-31';
const run = async c => exec(c);

test('days cross month, year and clock changes', () => {
  assert.equal(E.addDays(DAY, 1), '2027-02-01');
  assert.equal(E.addDays('2027-12-31', 1), '2028-01-01');
  assert.equal(E.addDays('2027-03-27', 2), '2027-03-29');
});

test('a ward opens after three healed patients, not four', () => {
  const s = E.newState();
  const ids = WARDS[0].patients.map(p => p.id);
  assert.ok(E.wardOpen(WARDS, s, 0));
  E.heal(s, ids[0], DAY); E.heal(s, ids[1], DAY);
  assert.equal(E.wardOpen(WARDS, s, 1), false);
  E.heal(s, ids[2], DAY);
  assert.ok(E.wardOpen(WARDS, s, 1));
});

test('reviews space out when right and come back tomorrow when wrong', () => {
  const s = E.newState();
  E.heal(s, 'vilma', DAY);
  assert.deepEqual(E.dueIds(s, DAY), []);
  assert.deepEqual(E.dueIds(s, '2027-02-01'), ['vilma']);
  E.review(s, 'vilma', true, '2027-02-01');
  assert.equal(s.healed.vilma.due, '2027-02-04');
  E.review(s, 'vilma', false, '2027-02-04');
  assert.equal(s.healed.vilma.due, '2027-02-05');
  for (let i = 0; i < 20; i++) E.review(s, 'vilma', true, DAY);
  assert.equal(s.healed.vilma.due, E.addDays(DAY, 90));
});

test('healing again keeps the review schedule', () => {
  const s = E.newState();
  E.heal(s, 'vilma', DAY); E.review(s, 'vilma', true, DAY);
  const before = structuredClone(s.healed.vilma);
  E.heal(s, 'vilma', '2027-05-01');
  assert.deepEqual(s.healed.vilma, before);
});

test('the transfer code survives accents and line breaks', () => {
  const s = E.newState();
  s.name = 'Őzike'; s.notes.vilma = { text: 'árvíztűrő "tükörfúrógép"', at: 5 }; E.visit(s, DAY); E.visit(s, DAY);
  const code = E.toCode(s);
  assert.deepEqual(E.fromCode(code.slice(0, 20) + '\n ' + code.slice(20)), s);
  assert.equal(s.days.length, 1);
});

test('broken or foreign codes are refused or stripped', () => {
  for (const bad of ['', 'hello', '%%%', btoa('null'), btoa('{"v":2}'), btoa('[1]')]) assert.equal(E.fromCode(bad), null, bad);
  const s = E.fromCode(btoa(JSON.stringify({ v: 1, name: 5, steps: { a: -1, b: 2, __proto__x: 1 }, healed: { a: { box: 99, due: 'x' } }, notes: 7, days: ['nope', DAY] })));
  assert.deepEqual(s, { ...E.newState(), steps: { b: 2 }, days: [DAY] });
});

test('merging two devices never loses anything', () => {
  const phone = E.newState(), laptop = E.newState();
  phone.name = 'A'; phone.steps = { ivan: 3, vilma: 2 }; phone.days = ['2027-01-01']; phone.notes.vilma = { text: 'új', at: 9 };
  E.heal(laptop, 'vilma', DAY); laptop.steps = { ivan: 1 }; laptop.days = ['2027-01-02']; laptop.notes.vilma = { text: 'régi', at: 3 };
  for (const m of [E.merge(phone, laptop), E.merge(laptop, phone)]) {
    assert.equal(m.name, 'A');
    assert.ok(m.healed.vilma);
    assert.deepEqual(m.steps, { ivan: 3 });
    assert.equal(m.days.length, 2);
    assert.equal(m.notes.vilma.text, 'új');
  }
});

test('the cart reports why it stopped', () => {
  const map = ['####', '#SB#', '####'];
  assert.equal(E.drive(map, ['R', 'G']).ok, true);
  assert.equal(E.drive(map, ['R', 'R']).fail, 'wall');
  assert.equal(E.drive(map, ['G']).fail, 'nobed');
  assert.equal(E.drive(map, ['R', 'G', 'G']).fail, 'twice');
  assert.equal(E.drive(map, ['R']).fail, 'missed');
  assert.equal(E.drive(map, ['wR:D', 'R', 'G']).ok, true);
});

test('another program with the same output is accepted, a commented-out one is not', async () => {
  assert.ok((await E.checkBuilt({ out: '3' }, 'console.log(2+1);', 'console.log(1+2);', run)).ok);
  const step = { want: '56', must: [['a\\s*\\*\\s*b', 'szorozz']] };
  assert.equal((await E.checkTyped(step, 'let a=8,b=7;\n// a*b\nconsole.log(56);', run)).message, 'szorozz');
});

test('the sandbox prints like the browser console and explains errors in Hungarian', () => {
  assert.equal(exec('console.log(["a", 1], true)').out, '["a", 1] true');
  assert.match(exec('while(true) console.log(1)').error, /TOO_MANY/);
  assert.match(explainError(exec('console.log(milk)').error), /milk/);
  assert.match(explainError(exec('const a=1; a=2').error), /const/);
  assert.match(explainError(exec('console.log("a"').error), /zárójel/i);
  assert.deepEqual(exec(instrument('let a = 1;\na = a + 1;', 'a', [0, 1])).watched, [{ line: 0, value: '1' }, { line: 1, value: '2' }]);
});

test('floors are numbered 1 to 12 and every machine is drawn', () => {
  assert.deepEqual([...WARDS, ...PLANNED].map(w => w.chapter), Array.from({ length: 12 }, (_, i) => i + 1));
  assert.deepEqual([...MACHINE_KINDS_DRAWN].sort(), [...KINDS].sort());
  for (const k of KINDS) for (const m of ['sick', 'ok', 'happy']) assert.ok(!machine(k, m).includes('undefined'));
});

test('the offline list and the ward index cover every file', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const index = readFileSync(new URL('../js/wards/index.js', import.meta.url), 'utf8');
  for (const dir of ['js', 'js/wards', 'fonts', 'icons', 'css']) {
    for (const f of readdirSync(new URL(`../${dir}/`, import.meta.url))) {
      if (/\.(js|css|woff2|png)$/.test(f)) assert.ok(sw.includes(`'${dir}/${f}'`), `${dir}/${f} missing from sw.js`);
      if (dir === 'js/wards' && /^\d/.test(f)) assert.ok(index.includes(f), `${f} missing from index.js`);
    }
  }
});

test('a very long notebook still fits in the transfer code', () => {
  const s = E.newState();
  s.notes.pirit = { text: 'őű'.repeat(200000), at: 1 };
  assert.deepEqual(E.fromCode(E.toCode(s)), s);
});
