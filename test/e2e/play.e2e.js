// Plays the whole game in a real browser, on a phone-sized screen.
import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from '../../scripts/serve.js';
import { WARDS } from '../../js/wards/index.js';
import { parseFill, newState, heal, addDays, dayOf } from '../../js/engine.js';
import { exec, instrument } from '../../js/sandbox.js';

const shots = new URL('./shots/', import.meta.url);
mkdirSync(shots, { recursive: true });
let server, browser, url;
before(async () => {
  server = createServer();
  await new Promise(r => server.listen(0, r));
  url = `http://localhost:${server.address().port}/`;
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'chrome' });
});
after(async () => { await browser?.close(); server?.close(); server?.closeAllConnections(); });

async function open({ width = 360, height = 740, state, hash = '', dark = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: 'reduce', hasTouch: true, colorScheme: dark ? 'dark' : 'light', serviceWorkers: 'block' });
  const page = await context.newPage();
  page.setDefaultTimeout(4000);
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  page.on('console', m => m.type() === 'error' && page.errors.push(m.text()));
  if (state) await page.addInitScript(s => { if (self === top) localStorage.gepkorhaz ??= s; }, JSON.stringify(state));
  await page.goto(url + hash);
  return page;
}
const shot = (page, name) => page.screenshot({ path: new URL(`${name}.png`, shots).pathname.replace(/^\/(\w:)/, '$1') });
const saved = page => page.evaluate(() => JSON.parse(localStorage.gepkorhaz));
const named = () => ({ ...newState(), name: 'Teszt' });
const clickText = (page, selector, text) => page.evaluate(([sel, t]) => {
  const el = [...document.querySelectorAll(sel)].find(e => e.textContent === t && !e.disabled);
  if (!el) throw new Error(`no "${t}" in ${sel}`);
  el.click();
}, [selector, text]);

async function fits(page, where) {
  const r = await page.evaluate(() => ({
    over: document.documentElement.scrollWidth - innerWidth,
    small: [...document.querySelectorAll('button, a')].filter(e => e.offsetParent && !e.matches('.slot')).filter(e => e.getBoundingClientRect().height < 40).map(e => e.textContent.slice(0, 30)),
  }));
  assert.ok(r.over <= 0, `${where}: page scrolls sideways by ${r.over}px`);
  assert.deepEqual(r.small, [], `${where}: touch targets too small`);
}

async function solve(page, s) {
  switch (s.t) {
    case 'info': break;
    case 'pick': await page.locator('.option[data-ok]').click(); break;
    case 'fill': for (const a of parseFill(s.code).answers) await clickText(page, '.tray .token', a); break;
    case 'order': for (const l of s.lines) await clickText(page, '.tray .token', l); break;
    case 'tap': for (const i of s.bug) await page.locator('.tappable button').nth(i).click(); break;
    case 'type': await page.fill('#code', s.sample); break;
    case 'trace':
      for (const w of exec(instrument(s.code, s.watch, s.at)).watched) {
        await page.locator('.line.now').waitFor();
        await page.fill('#trace', w.value);
        await page.click('#main');
      }
      break;
    case 'cart':
      for (const c of s.sol) await page.locator('.pad .token').nth(s.cmds.indexOf(c)).click();
      for (let i = 1; i < (s.rep ?? 1); i++) await page.getByLabel('Többször').click();
  }
  if (!['pick', 'tap', 'trace'].includes(s.t)) await page.click('#main');
  if (s.t !== 'info') {
    await page.locator('.feedback.good').waitFor();
  }
}

describe('game', { concurrency: 4 }, () => {
test('two open tabs do not overwrite each other', async () => {
  const page = await open({ state: named(), hash: '#/szoba' });
  const other = await page.context().newPage();
  await other.goto(url);
  await other.evaluate(() => {
    const s = JSON.parse(localStorage.gepkorhaz);
    s.healed.pirit = { box: 0, due: '2030-01-02', at: '2030-01-01' };
    localStorage.gepkorhaz = JSON.stringify(s);
  });
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: 'Éjszakai fény' }).click();
  const s = await saved(page);
  assert.equal(s.theme, 'night');
  assert.ok(s.healed.pirit);
  await page.context().close();
});

test('first visit: name, hospital, first patient', async () => {
  const page = await open();
  await shot(page, 'welcome');
  await fits(page, 'welcome');
  await page.fill('#name', 'Teszt');
  await page.getByRole('button', { name: 'Kezdem a műszakot' }).click();
  await page.locator('.hospital').waitFor();
  await fits(page, 'hospital');
  await shot(page, 'hospital-new');
  await page.getByRole('link', { name: /Következő: Vilma/ }).click();
  await page.getByRole('button', { name: 'Megvizsgálom' }).waitFor();
  await shot(page, 'admission');
});

// Every ward is played from start to end, with the wards before it already healed.
for (const [w, ward] of WARDS.entries()) {
  test(`ward ${ward.chapter}: every exercise solved by hand`, async () => {
    const state = named();
    for (const old of WARDS.slice(0, w)) for (const p of old.patients) heal(state, p.id, dayOf(new Date()));
    const page = await open({ state });
    const seen = new Set();
    for (const p of ward.patients) {
      await page.goto(`${url}#/beteg/${p.id}`);
      await page.getByRole('button', { name: 'Megvizsgálom' }).click();
      for (const [i, s] of p.steps.entries()) {
        const where = `${p.id} step ${i + 1} (${s.t})`;
        await page.locator('.ask p').waitFor();
        await fits(page, where);
        const first = !seen.has(s.t);
        seen.add(s.t);
        if (first) await shot(page, `w${ward.chapter}-${s.t}-a`);
        await solve(page, s).catch(async e => { await shot(page, `FAILED-${p.id}`); throw new Error(`${where}: ${e.message}`); });
        if (s.t === 'info') continue;
        await fits(page, `${where} solved`);
        if (first) await shot(page, `w${ward.chapter}-${s.t}-b`);
        await page.click('#main');
      }
      await page.locator('.stamp').waitFor();
      await fits(page, `${p.id} discharge`);
    }
    await shot(page, `w${ward.chapter}-done`);
    const s = await saved(page);
    assert.equal(Object.keys(s.healed).length, (w + 1) * 4);
    assert.deepEqual(s.tries, {});
    await page.goto(`${url}#/`);
    await page.getByText(w === WARDS.length - 1 ? 'Minden gép meggyógyult' : `Következő: ${WARDS[w + 1]?.patients[0].name}`).waitFor();
    assert.deepEqual(page.errors, []);
  });
}

test('wrong answers teach, and nobody gets stuck', async () => {
  const page = await open({ state: named(), hash: '#/beteg/pirit' });
  await page.getByRole('button', { name: 'Megvizsgálom' }).click();
  await page.click('#main');
  await page.getByRole('button', { name: 'Csavar súg' }).click();
  await page.locator('.feedback.note').waitFor();
  await page.locator('.tappable button').nth(1).click();
  await page.locator('.feedback.miss').waitFor();
  await page.locator('.tappable button').nth(2).click();
  await page.getByRole('button', { name: 'Mutasd meg', exact: true }).click();
  await page.locator('.tappable .glow').click();
  await page.locator('.feedback.good').waitFor();
  await page.click('#main');
  assert.equal((await saved(page)).tries.pirit, 2);
});

test('an endless loop is stopped and explained, curly quotes are repaired', async () => {
  const state = { ...named(), steps: { pirit: 4 } };
  const page = await open({ state, hash: '#/beteg/pirit' });
  await page.fill('#code', 'while (true) {}');
  await page.click('#main');
  await page.getByText('Végtelen ciklus').waitFor();
  await page.fill('#code', 'console.log(Jó);');
  await page.click('#main');
  await page.getByText('Nem ismerem ezt a nevet: Jó').waitFor();
  await shot(page, 'type-error');
  await page.fill('#code', 'console.log(„Jó étvágyat!”);');
  await page.click('#main');
  await page.locator('.feedback.good').waitFor();
});

test('the baby wakes up: close the page, come back, continue at the same step', async () => {
  const page = await open({ state: named(), hash: '#/beteg/vilma' });
  await page.getByRole('button', { name: 'Megvizsgálom' }).click();
  await page.click('#main');
  await solve(page, WARDS[0].patients[0].steps[1]);
  await page.click('#main');
  await page.locator('.tray.lines').waitFor();
  await page.goto(url);
  await page.reload();
  await page.getByRole('link', { name: 'Folytatás: Vilma' }).click();
  await page.locator('.tray.lines').waitFor();
  await page.goBack();
  await page.locator('.hospital').waitFor();
});

test('a cart left running does not disturb the next page', async () => {
  const page = await open({ state: { ...named(), steps: { gurul: 1 } }, hash: '#/beteg/gurul' });
  for (const n of [0, 0, 2]) await page.locator('.pad .token').nth(n).click();
  await page.click('#main');
  await page.goto(`${url}#/zsebkonyv`);
  await page.waitForTimeout(900);
  assert.equal(await page.locator('h1').textContent(), 'Zsebkönyv');
  assert.deepEqual(page.errors, []);
});

test('locked wards stay locked, unknown addresses go home', async () => {
  const page = await open({ state: named(), hash: '#/beteg/piri' });
  await page.locator('.hospital').waitFor();
  await page.goto(`${url}#/beteg/nincs-ilyen`);
  await page.locator('.hospital').waitFor();
});

test('round, pocket book notes, and moving progress to another device', async () => {
  const state = named();
  const ago = addDays(dayOf(new Date()), -10);
  for (const p of WARDS[0].patients) heal(state, p.id, ago);
  state.days = [ago];
  const page = await open({ state });
  await page.getByText('Minden úgy van, ahogy hagytad').waitFor();
  await shot(page, 'hospital-back');
  await page.getByRole('link', { name: /Vizit: 3/ }).click();
  for (let i = 0; i < 3; i++) {
    const say = await page.locator('.ask p').textContent();
    const step = WARDS[0].patients.flatMap(p => p.steps).find(s => s.say.replace(/[`*]/g, '') === say);
    await solve(page, step);
    await page.click('#main');
    await page.waitForFunction(old => document.querySelector('.ask p')?.textContent !== old, say);
  }
  await page.getByText('Vizit kész').waitFor();
  await shot(page, 'round-done');
  assert.equal(Object.values((await saved(page)).healed).filter(x => x.box === 1).length, 3);

  await page.goto(`${url}#/zsebkonyv`);
  await page.fill('#note-vilma', 'Mint a protokoll. <b>őű</b>');
  await fits(page, 'pocket book');
  await shot(page, 'pocket-book');
  await page.goto(`${url}#/szoba`);
  await fits(page, 'staff room');
  await shot(page, 'staff-room');
  const code = await page.inputValue('#mycode');

  const laptop = await open({ width: 1280, height: 800, state: { ...named(), steps: { ivan: 2 } }, hash: '#/szoba' });
  await laptop.fill('#paste', 'nem kód');
  await laptop.getByRole('button', { name: 'Betöltés' }).click();
  await laptop.getByText('nem tudom elolvasni').waitFor();
  await laptop.fill('#paste', code);
  await laptop.getByRole('button', { name: 'Betöltés' }).click();
  await laptop.getByText('Kész, betöltöttem').waitFor();
  const merged = await saved(laptop);
  assert.equal(Object.keys(merged.healed).length, 4);
  assert.equal(merged.steps.ivan, 2);
  await laptop.goto(url);
  await laptop.locator('.hospital').waitFor();
  await shot(laptop, 'laptop-hospital');
  await laptop.goto(`${url}#/beteg/ivan`);
  await laptop.locator('.ask').waitFor();
  await shot(laptop, 'laptop-step');
});

test('night light', async () => {
  const state = named();
  for (const p of WARDS[0].patients.slice(0, 3)) heal(state, p.id, dayOf(new Date()));
  const page = await open({ state, dark: true });
  await shot(page, 'night-hospital');
  await page.goto(`${url}#/beteg/pirit`);
  await shot(page, 'night-admission');
  await page.goto(`${url}#/szoba`);
  await page.getByRole('button', { name: 'Felkapcsolom a villanyt' }).click();
  assert.equal(await page.getAttribute('html', 'data-theme'), 'day');
});

test('works offline after the first visit', async () => {
  const context = await browser.newContext({ viewport: { width: 360, height: 740 } });
  const page = await context.newPage();
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => (await (await caches.open('gepkorhaz-v1')).keys()).length > 25);
  await context.setOffline(true);
  await page.reload();
  await page.fill('#name', 'Teszt');
  await page.getByRole('button', { name: 'Kezdem a műszakot' }).click();
  await page.locator('.hospital').waitFor();
});
});
