/*
 * Browser smoke test: menu -> game -> results, at phone size, using headless Chrome.
 * Run:  node e2e.smoke.js        (needs the `playwright` package and a Chrome/Chromium)
 * Env:  CHROME_PATH=/path/to/chrome    SHOT_DIR=/dir/for/screenshots
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const root = __dirname;
const url = 'file://' + path.join(root, 'index.html');
const shotDir = process.env.SHOT_DIR || path.join(root, 'shots');
fs.mkdirSync(shotDir, { recursive: true });

let checks = 0;
function ok(cond, msg) { if (!cond) throw new Error('FAIL: ' + msg); checks++; }

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']
  });
  const ctx = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto(url);
  await page.waitForSelector('#screen-menu:not([hidden])');
  ok(await page.locator('.gen-card').count() === 6, '6 generation cards (no Gen Beta)');
  ok(await page.locator('.gen-card[data-gen="beta"]').count() === 0, 'beta card gone');

  // ---- the menu fits one screen at common phone / tablet / desktop sizes ----
  const sizes = [[375, 667], [360, 640], [360, 740], [390, 844], [412, 915], [768, 1024], [1280, 800]];
  const fit = () => page.evaluate(() => ({
    v: document.querySelector('#app').scrollHeight - document.querySelector('#app').clientHeight,
    h: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    page: document.documentElement.scrollHeight - window.innerHeight,
    start: document.querySelector('#btn-start').getBoundingClientRect().bottom <= window.innerHeight
  }));
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(700);                     // let the entrance animation settle
    const f = await fit();
    ok(f.v <= 0 && f.page <= 0 && f.h <= 0 && f.start, 'menu fits ' + w + 'x' + h + ' ' + JSON.stringify(f));
    const rowsVisible = await page.evaluate(() => {
      const list = document.querySelector('#player-list').getBoundingClientRect();
      return [...document.querySelectorAll('.player-row')].slice(0, 2).every((r) => { const b = r.getBoundingClientRect(); return b.top >= list.top - 1 && b.bottom <= list.bottom + 1; });
    });
    ok(rowsVisible, 'both player rows fully visible at ' + w + 'x' + h);
  }
  // every era keeps both player rows visible and the page un-scrolled on short phones
  const rowsOk = () => page.evaluate(() => {
    const list = document.querySelector('#player-list').getBoundingClientRect();
    return [...document.querySelectorAll('.player-row')].slice(0, 2).every((r) => { const b = r.getBoundingClientRect(); return b.top >= list.top - 1 && b.bottom <= list.bottom + 1; });
  });
  for (const [w, h] of [[375, 667], [360, 640], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const id of ['silent', 'boomers', 'genx', 'millennials', 'genz', 'alpha']) {
      await page.click('.gen-card[data-gen="' + id + '"]');
      await page.waitForTimeout(150);
      const f = await fit();
      ok(f.v <= 0 && f.page <= 0 && f.h <= 0 && f.start && await rowsOk(), 'menu fits in ' + id + ' at ' + w + 'x' + h + ' ' + JSON.stringify(f));
    }
  }
  await page.click('.gen-card[data-gen="genx"]');
  // many players: the page still does not scroll (the player list scrolls inside its panel)
  await page.setViewportSize({ width: 375, height: 667 });
  for (let i = 0; i < 6; i++) await page.click('#btn-add-player');
  await page.waitForTimeout(300);
  const f8 = await fit();
  ok(f8.v <= 0 && f8.page <= 0 && f8.start, '8 players still fit one screen ' + JSON.stringify(f8));
  ok(await page.evaluate(() => { const l = document.querySelector('#player-list'); return l.scrollHeight > l.clientHeight; }), 'player list scrolls inside its panel');
  ok(await page.locator('#btn-add-player').isDisabled(), 'add disabled at 8 players');
  while (await page.locator('.player-row').count() > 2) await page.click('.player-row:last-child .icon-btn');
  await page.setViewportSize({ width: 375, height: 740 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(shotDir, '01-menu.png'), fullPage: true });

  // ---- validation ----
  await page.click('#btn-start');
  ok(await page.locator('.player-row.invalid').count() === 2, 'blank names flagged');
  await page.fill('.player-row:nth-child(1) input', 'Sarah');
  await page.fill('.player-row:nth-child(2) input', 'sarah');
  await page.click('#btn-start');
  ok((await page.locator('.player-row:nth-child(2) .field-error').textContent()).includes('different'), 'duplicate flagged');
  await page.fill('.player-row:nth-child(2) input', 'Joe');

  // remove button disabled at 2 players, add a third, then remove it
  ok(await page.locator('.player-row .icon-btn').first().isDisabled(), 'cannot go below 2 players');
  await page.click('#btn-add-player');
  ok(await page.locator('.player-row').count() === 3, 'third player added');
  await page.click('.player-row:nth-child(3) .icon-btn');
  ok(await page.locator('.player-row').count() === 2, 'third player removed');

  // custom rounds validation
  await page.fill('#custom-rounds', '0');
  ok(await page.locator('#custom-rounds.selected').count() === 1, 'typing in the custom field selects it');
  await page.click('#btn-start');
  ok(!(await page.locator('#rounds-error').isHidden()), 'bad custom rounds flagged');
  await page.fill('#custom-rounds', '2');

  // pick a generation (theme switches live)
  await page.click('.gen-card[data-gen="millennials"]');
  ok((await page.getAttribute('body', 'data-theme')) === 'millennials', 'theme follows selection');

  // ---- start ----
  await page.click('#btn-start');
  await page.waitForSelector('#screen-game:not([hidden])');
  ok((await page.textContent('#turn-name')) === "SARAH'S TURN", 'Sarah goes first');
  ok((await page.textContent('#round-label')) === 'ROUND 1 / 2', 'round label');
  ok((await page.textContent('#score-label')) === 'SCORE 0', 'score label');
  ok(await page.locator('.sound-btn').count() === 3, 'exactly three sound buttons');
  ok(await page.locator('.btn-correct').count() === 1, 'one correct button');
  await page.screenshot({ path: path.join(shotDir, '02-game.png') });

  // ---- sounds: play, playing state, restart, auto-stop at 5 s ----
  await page.click('.sound-btn[data-sound="0"]');
  ok(await page.locator('.sound-btn[data-sound="0"].playing').count() === 1, 'sound 1 shows playing');
  await page.click('.sound-btn[data-sound="1"]');
  ok(await page.locator('.sound-btn.playing').count() === 1 && await page.locator('.sound-btn[data-sound="1"].playing').count() === 1, 'starting sound 2 stops sound 1');
  await page.screenshot({ path: path.join(shotDir, '03-playing.png') });
  const t0 = Date.now();
  await page.click('.sound-btn[data-sound="1"]');           // restart same sound
  ok(await page.locator('.sound-btn[data-sound="1"].playing').count() === 1, 'restart keeps playing');
  await page.waitForSelector('.sound-btn.playing', { state: 'detached', timeout: 8000 });
  const dur = Date.now() - t0;
  ok(dur > 4400 && dur < 5900, 'sound stops after ~5 s (took ' + dur + ' ms)');

  // ---- hint ----
  await page.click('#btn-hint');
  ok(!(await page.locator('#modal-hint').isHidden()), 'hint modal opens');
  ok((await page.textContent('#hint-text')).toLowerCase().includes('hint'), 'hint text shown');
  ok(await page.locator('#peek-answer').isHidden(), 'answer hidden until peek');
  await page.click('#btn-peek');
  ok(!(await page.locator('#peek-answer').isHidden()), 'peek reveals answer');
  await page.click('#btn-hint-close');
  ok(await page.locator('#modal-hint').isHidden(), 'hint modal closes');

  // ---- turn 1 (Sarah): correct, with double tap ----
  await page.dblclick('#btn-correct');
  await page.waitForSelector('#modal-result:not([hidden])');
  ok((await page.textContent('#result-badge')).includes('CORRECT'), 'result: correct');
  ok((await page.textContent('#result-points')).startsWith('+1'), '+1 point only (double tap blocked)');
  ok((await page.textContent('#result-next')).includes('Joe'), 'next up Joe');
  await page.screenshot({ path: path.join(shotDir, '04-result.png') });

  // undo then re-submit proves no stuck state
  await page.click('#btn-undo');
  ok(await page.locator('#modal-result').isHidden(), 'undo closes result');
  ok((await page.textContent('#turn-name')) === "SARAH'S TURN", 'still Sarah after undo');
  ok((await page.textContent('#score-label')) === 'SCORE 0', 'score restored after undo');
  await page.click('#btn-correct');
  await page.waitForSelector('#modal-result:not([hidden])');
  await page.click('#btn-next');
  ok((await page.textContent('#turn-name')) === "JOE'S TURN", 'Joe next');

  // ---- host-judged answer window (never auto-scores) ----
  await page.evaluate(() => { NTE.CONFIG.ANSWER_SECONDS = 2; });
  await page.click('.sound-btn[data-sound="0"]');
  await page.click('#btn-answer');
  ok(await page.locator('#answer-overlay').isVisible(), 'answer overlay shown');
  ok(await page.locator('.sound-btn.playing').count() === 0, 'answer stops all sounds');
  await page.waitForTimeout(2600);
  ok((await page.textContent('#ao-title')).includes('TIME'), 'time up message');
  ok(await page.locator('#modal-result').isHidden(), 'time up does not auto-score');
  ok((await page.textContent('#score-label')) === 'SCORE 0', 'score unchanged after time up');
  await page.click('.sound-btn[data-sound="1"]');
  ok(await page.locator('#answer-overlay').isHidden(), 'tapping a sound cancels answering');
  await page.click('#btn-answer'); await page.click('#btn-answer');
  ok(await page.locator('#answer-overlay').isHidden(), 'Cancel button ends answering');

  // ---- refresh keeps the game ----
  await page.reload();
  await page.waitForSelector('#screen-game:not([hidden])');
  ok((await page.textContent('#turn-name')) === "JOE'S TURN", 'game restored after refresh');

  // ---- turn 2 (Joe): pass with confirmation ----
  await page.click('#btn-pass');
  ok(!(await page.locator('#modal-confirm').isHidden()), 'pass asks for confirmation');
  await page.click('#btn-confirm-no');
  ok(await page.locator('#modal-result').isHidden(), 'cancel does not advance');
  ok((await page.textContent('#turn-name')) === "JOE'S TURN", 'still Joe after cancel');
  await page.click('#btn-pass');
  await page.click('#btn-confirm-yes');
  await page.waitForSelector('#modal-result:not([hidden])');
  ok((await page.textContent('#result-badge')).includes('INCORRECT'), 'result: incorrect');
  await page.click('#btn-next');

  // ---- round 2 ----
  ok((await page.textContent('#round-label')) === 'ROUND 2 / 2', 'round 2');
  ok((await page.textContent('#turn-name')) === "SARAH'S TURN", 'Sarah again');
  await page.click('#btn-correct'); await page.waitForSelector('#modal-result:not([hidden])'); await page.click('#btn-next');
  ok((await page.textContent('#turn-name')) === "JOE'S TURN", 'Joe round 2');
  await page.click('#btn-correct'); await page.waitForSelector('#modal-result:not([hidden])');
  ok((await page.textContent('#btn-next')).includes('RESULTS'), 'last turn button says results');
  await page.click('#btn-next');

  // ---- results (Sarah 2 vs Joe 1) ----
  await page.waitForSelector('#screen-results:not([hidden])');
  ok((await page.textContent('#results-winner')) === 'SARAH', 'Sarah wins');
  ok((await page.textContent('#results-kicker')) === 'WINNER!', 'winner kicker');
  ok(await page.locator('.lb-row').count() === 2, 'two leaderboard rows');
  const first = await page.locator('.lb-row').first().innerText();
  ok(/Sarah/.test(first) && /2 pts/.test(first) && /100%/.test(first), 'Sarah row stats: ' + first.replace(/\n/g, ' '));
  const second = await page.locator('.lb-row').nth(1).innerText();
  ok(/Joe/.test(second) && /1 pt/.test(second) && /50%/.test(second), 'Joe row stats: ' + second.replace(/\n/g, ' '));
  ok(/\b1\b[\s\S]*Hints/i.test(first), 'hint counted for Sarah');
  await page.screenshot({ path: path.join(shotDir, '05-results.png'), fullPage: true });

  // refresh on results stays on results
  await page.reload();
  await page.waitForSelector('#screen-results:not([hidden])');
  ok((await page.textContent('#results-winner')) === 'SARAH', 'results restored after refresh');

  // ---- play again, then main menu ----
  await page.click('#btn-play-again');
  await page.waitForSelector('#screen-game:not([hidden])');
  ok((await page.textContent('#turn-name')) === "SARAH'S TURN", 'play again starts fresh');
  ok((await page.textContent('#score-label')) === 'SCORE 0', 'scores reset');
  await page.click('#btn-menu');
  await page.click('#btn-menu-quit');
  await page.click('#btn-confirm-yes');
  await page.waitForSelector('#screen-menu:not([hidden])');
  ok((await page.inputValue('.player-row:nth-child(1) input')) === 'Sarah', 'names remembered on menu');

  // ---- every theme: no horizontal scroll, fixed layout, screenshot ----
  const gens = ['silent', 'boomers', 'genx', 'millennials', 'genz', 'alpha'];
  const fonts = {};
  for (const id of gens) {
    await page.click('.gen-card[data-gen="' + id + '"]');
    await page.click('#btn-start');
    await page.waitForSelector('#screen-game:not([hidden])');
    ok((await page.getAttribute('body', 'data-theme')) === id, 'theme ' + id);
    fonts[id] = await page.evaluate(() => ['body', '.game-title', '.era-label', '.turn-name', '.stat', '.listen-heading', '.sound-name', '.sound-state', '.btn-correct', '.tool-btn']
      .map((s) => { const c = getComputedStyle(document.querySelector(s)); return s + '|' + c.fontFamily + '|' + c.fontStyle + '|' + c.fontWeight; }).join(';'));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(overflow <= 0, id + ' has no horizontal scroll (overflow ' + overflow + ')');
    const order = await page.evaluate(() => ['.game-title', '.era-label', '.turn-name', '#round-label', '#era-art', '.listen-heading', '.sound-btn[data-sound="0"]', '.sound-btn[data-sound="1"]', '.sound-btn[data-sound="2"]', '#btn-correct']
      .map((s) => document.querySelector(s).getBoundingClientRect().top));
    ok(order.every((v, i) => i === 0 || v >= order[i - 1]), id + ' layout order preserved');
    const btnH = await page.evaluate(() => [...document.querySelectorAll('.sound-btn, #btn-correct')].map((b) => b.getBoundingClientRect().height));
    ok(btnH.every((h) => h >= 60), id + ' touch targets >= 60px');
    await page.screenshot({ path: path.join(shotDir, 'theme-' + id + '.png'), fullPage: true });
    await page.click('#btn-menu'); await page.click('#btn-menu-quit'); await page.click('#btn-confirm-yes');
    await page.waitForSelector('#screen-menu:not([hidden])');
  }

  ok(new Set(Object.values(fonts)).size === 1, 'identical fonts (family, style, weight) in every era');

  // ---- tie handling through the UI ----
  await page.click('.chip:has-text("5")');
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('nameThatEra.setup.v1'));
    s.roundsChoice = 'custom'; s.customRounds = '1'; localStorage.setItem('nameThatEra.setup.v1', JSON.stringify(s));
  });
  await page.reload();
  await page.click('#btn-start');
  await page.waitForSelector('#screen-game:not([hidden])');
  await page.click('#btn-correct'); await page.waitForSelector('#modal-result:not([hidden])'); await page.click('#btn-next');
  await page.click('#btn-correct'); await page.waitForSelector('#modal-result:not([hidden])'); await page.click('#btn-next');
  await page.waitForSelector('#screen-results:not([hidden])');
  ok((await page.textContent('#results-kicker')) === "IT'S A TIE!", 'tie shown');
  ok((await page.textContent('#results-winner')).includes('&'), 'both names shown for tie');
  await page.screenshot({ path: path.join(shotDir, '06-tie.png'), fullPage: true });

  // ---- reset all ----
  await page.click('#btn-main-menu');
  await page.click('#btn-reset-all');
  await page.click('#btn-confirm-yes');
  ok((await page.inputValue('.player-row:nth-child(1) input')) === '', 'reset clears names');
  const leftovers = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('nameThatEra') && k !== 'nameThatEra.setup.v1'));
  ok(leftovers.length === 0, 'no saved game left');

  ok(errors.length === 0, 'no console/page errors: ' + errors.join(' | '));
  await browser.close();
  console.log('E2E passed: ' + checks + ' checks. Screenshots in ' + shotDir);
})().catch((e) => { console.error(e.message || e); process.exit(1); });
