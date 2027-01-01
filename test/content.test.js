// Proves every exercise is solvable, every wrong option is wrong, and every text fits a phone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { exec, instrument } from '../js/sandbox.js';
import { parseFill, assemble, checkBuilt, checkTyped, drive } from '../js/engine.js';
import { KINDS } from '../js/machine-kinds.js';

const MAX_CODE_WIDTH = 36;
const dir = new URL('../js/wards/', import.meta.url);
const files = readdirSync(dir).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const wards = await Promise.all(files.map(async f => ({ f, ward: (await import(new URL(f, dir))).default })));
const run = async code => exec(code);

const text = (v, max, where) => {
  assert.equal(typeof v, 'string', `${where}: missing text`);
  assert.ok(v.length > 0 && v.length <= max, `${where}: ${v.length} chars, max ${max}`);
  assert.ok(!v.includes('—'), `${where}: no em dash`);
};
const width = (code, where) => {
  for (const l of code.split('\n')) assert.ok(l.length <= MAX_CODE_WIDTH, `${where}: line too wide for a phone (${l.length}): ${l}`);
};

const checks = {
  info(s, w) { if (s.code) width(s.code, w); },
  async pick(s, w) {
    text(s.ok, 90, `${w} ok`);
    assert.ok(s.bad.length >= 2 && s.bad.length <= 3, `${w}: 2-3 wrong options`);
    for (const [opt, why] of s.bad) { text(opt, 90, `${w} bad`); text(why, 200, `${w} bad why`); }
    assert.equal(new Set([s.ok, ...s.bad.map(b => b[0])]).size, s.bad.length + 1, `${w}: duplicate options`);
    if (s.code) width(s.code, w);
    if (s.runs) {
      const r = exec(s.code);
      assert.equal(r.error ?? r.out, s.ok, `${w}: real output differs from ok`);
    }
  },
  async fill(s, w) {
    const { text: parts, answers } = parseFill(s.code);
    assert.ok(answers.length >= 1 && answers.length <= 4, `${w}: 1-4 gaps`);
    assert.ok(s.extra.length >= 1, `${w}: needs a wrong token`);
    const right = assemble(parts, answers);
    width(right, w);
    if (s.out !== undefined) {
      const r = exec(right);
      assert.equal(r.error, null, w);
      assert.equal(r.out, s.out, w);
    } else assert.notEqual(s.lang ?? 'js', 'js', `${w}: js fill needs out`);
    if (s.lang === 'css') assert.ok(s.html, `${w}: css needs html for the preview`);
    // a lone wrong token in each gap must fail
    for (let i = 0; i < answers.length; i++) for (const x of s.extra) {
      const chosen = [...answers]; chosen[i] = x;
      assert.equal((await checkBuilt(s, assemble(parts, chosen), right, run)).ok, false, `${w}: "${x}" in gap ${i + 1} also passes`);
    }
  },
  async order(s, w) {
    assert.ok(s.lines.length >= 3 && s.lines.length <= 7, `${w}: 3-7 lines`);
    assert.equal(new Set([...s.lines, ...(s.extra ?? [])]).size, s.lines.length + (s.extra?.length ?? 0), `${w}: duplicate lines`);
    width([...s.lines, ...(s.extra ?? [])].join('\n'), w);
    if (s.out !== undefined) {
      const r = exec(s.lines.join('\n'));
      assert.equal(r.error, null, w);
      assert.equal(r.out, s.out, w);
    } else assert.notEqual(s.lang ?? 'js', 'js', `${w}: js order needs out`);
  },
  tap(s, w) {
    const n = s.code.split('\n').length;
    width(s.code + '\n' + s.fix, w);
    assert.ok(n >= 3, `${w}: at least 3 lines`);
    assert.ok(s.bug.length && s.bug.every(i => i >= 0 && i < n), `${w}: bug line out of range`);
    assert.notEqual(s.code, s.fix, w);
    if (s.out !== undefined) {
      const fixed = exec(s.fix);
      assert.equal(fixed.error, null, w);
      assert.equal(fixed.out, s.out, w);
      assert.notEqual(exec(s.code).out, s.out, `${w}: the buggy code already works`);
    }
  },
  async type(s, w) {
    width(s.sample, w);
    assert.equal(typeof s.start, 'string', w);
    assert.ok(s.want !== undefined || s.must?.length, `${w}: needs want or must`);
    for (const [, msg] of s.must ?? []) text(msg, 160, `${w} must`);
    const good = await checkTyped(s, s.sample, run);
    assert.ok(good.ok, `${w}: sample fails: ${JSON.stringify(good)}`);
    assert.equal((await checkTyped(s, s.start, run)).ok, false, `${w}: start already passes`);
  },
  cart(s, w) {
    assert.ok(s.sol.length <= s.max && s.max <= 9, `${w}: solution longer than max, or max > 9`);
    assert.ok(s.sol.every(c => s.cmds.includes(c)), `${w}: command not offered`);
    for (const m of s.maps) {
      assert.ok(m.every(r => r.length === m[0].length) && m[0].length <= 8 && m.length <= 7, `${w}: map shape`);
      assert.equal(m.join('').split('S').length, 2, `${w}: exactly one S`);
      assert.ok(m.join('').includes('B'), `${w}: needs a bed`);
      assert.ok(drive(m, s.sol, s.rep ?? 1).ok, `${w}: solution fails: ${drive(m, s.sol, s.rep ?? 1).fail}`);
    }
  },
  trace(s, w) {
    width(s.code, w);
    const r = exec(instrument(s.code, s.watch, s.at));
    assert.equal(r.error, null, w);
    assert.ok(r.watched.length >= 2 && r.watched.length <= 6, `${w}: ${r.watched.length} stops, want 2-6`);
  },
};

const ids = new Set();
const kinds = new Set();
for (const { f, ward } of wards) {
  test(f, async t => {
    for (const k of ['id', 'name', 'topic', 'intro']) text(ward[k], 160, `${f} ${k}`);
    text(ward.job.text, 220, `${f} job`); text(ward.job.say, 220, `${f} job say`);
    assert.equal(ward.chapter, Number(f.slice(0, 2)));
    assert.equal(ward.patients.length, 4);
    for (const p of ward.patients) {
      await t.test(p.id, async () => {
        assert.match(p.id, /^[a-z0-9-]+$/);
        assert.ok(!ids.has(p.id), 'duplicate id'); ids.add(p.id);
        assert.ok(KINDS.includes(p.kind) && !kinds.has(p.kind), `kind ${p.kind}`); kinds.add(p.kind);
        text(p.name, 14, 'name'); text(p.what, 22, 'what');
        text(p.complaint, 130, 'complaint'); text(p.cured, 110, 'cured');
        for (const k of ['term', 'en', 'de']) text(p.card[k], 40, `card ${k}`);
        text(p.card.text, 180, 'card text');
        if (p.card.code) width(p.card.code, 'card');
        assert.ok(p.steps.length >= 4 && p.steps.length <= 6, 'step count');
        assert.ok(p.steps.filter(s => s.t === 'info').length <= 2, 'too much reading');
        for (const [i, s] of p.steps.entries()) {
          const w = `${p.id} step ${i + 1} (${s.t})`;
          assert.ok(checks[s.t], `${w}: unknown type`);
          text(s.say, s.t === 'info' ? 300 : 200, `${w} say`);
          if (s.t !== 'info') { text(s.hint, 160, `${w} hint`); text(s.why, 200, `${w} why`); }
          await checks[s.t](s, w);
        }
      });
    }
  });
}
