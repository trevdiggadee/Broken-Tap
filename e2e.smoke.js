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
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_TUNNEL|ERR_NAME_NOT_RESOLVED|ERR_INTERNET|ERR_CONNECTION/.test(m.text())) errors.push(m.text()); });

  /** Play and judge all three sounds of the current turn; waits for the turn summary. */
  async function judgeTurn(verdicts) {
    for (let k = 0; k < 3; k++) {
      await page.click('.sound-btn[data-sound="' + k + '"]');
      await page.click('.judge[data-sound="' + k + '"][data-judge="' + verdicts[k] + '"]');
    }
    await page.waitForSelector('#modal-result:not([hidden])');
  }

  /** Add players through the single name box. */
  async function addPlayers(names) {
    for (const n of names) { await page.fill('#player-input', n); await page.click('#btn-add-player'); }
  }

  await page.goto(url);
  await page.waitForSelector('#screen-menu:not([hidden])');
  ok(await page.locator('.player-chip').count() === 0, 'menu starts with no players');
  ok(await page.locator('#player-input').count() === 1 && await page.locator('.player-row').count() === 0, 'one single name input');
  await addPlayers(['Sarah', 'Joe']);
  ok(await page.locator('.player-chip').count() === 2, 'two players added as circles');
  ok((await page.locator('.player-circle').first().textContent()).trim() === 'S', 'circle shows the first letter');
  ok((await page.inputValue('#player-input')) === '', 'name box clears after adding');
  ok(await page.locator('.gen-card').count() === 6, '6 generation cards (no Gen Beta)');
  ok(await page.locator('.gen-card[data-gen="beta"]').count() === 0, 'beta card gone');

  // ---- the menu fits one screen at common phone / tablet / desktop sizes ----
  const rowsOk = () => page.evaluate(() => {
    const list = document.querySelector('#player-list').getBoundingClientRect();
    return [...document.querySelectorAll('.player-chip')].slice(0, 2).every((r) => { const b = r.getBoundingClientRect(); return b.top >= list.top - 1 && b.bottom <= list.bottom + 1; });
  });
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
    ok(await rowsOk(), 'player circles fully visible at ' + w + 'x' + h);
  }
  // every era keeps the player circles visible and the page un-scrolled on short phones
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
  await addPlayers(['Ann', 'Ben', 'Cy', 'Di', 'Ed', 'Flo']);
  await page.waitForTimeout(300);
  const f8 = await fit();
  ok(f8.v <= 0 && f8.page <= 0 && f8.start, '8 players still fit one screen ' + JSON.stringify(f8));
  ok(await page.evaluate(() => { const l = document.querySelector('#player-list'); return l.scrollHeight > l.clientHeight; }), 'player list scrolls inside its panel');
  ok(await page.locator('#btn-add-player').isDisabled() && await page.locator('#player-input').isDisabled(), 'add disabled at 8 players');
  while (await page.locator('.player-chip').count() > 2) { await page.click('.player-chip:last-child .player-circle'); await page.click('#btn-edit-remove'); }
  ok(await page.locator('#modal-player').isHidden(), 'edit popup closes after removing');
  await page.setViewportSize({ width: 375, height: 740 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(shotDir, '01-menu.png'), fullPage: true });

  // ---- new menu look: long rounded name fields, glowing selected era + rounds, game name ----
  ok((await page.title()) === 'MY GENERATION', 'game is called MY GENERATION');
  ok(await page.locator('img.menu-logo').count() === 1, 'header picture present');
  ok(await page.locator('.gen-card img').count() === 6, 'six era picture cards');
  const look = await page.evaluate(() => {
    const vw = window.innerWidth, pill = document.querySelector('.name-pill').getBoundingClientRect();
    const sel = getComputedStyle(document.querySelector('.gen-card.selected'));
    const chip = getComputedStyle(document.querySelector('#round-chips .chip.selected'));
    return { wide: pill.width / vw, radius: parseFloat(getComputedStyle(document.querySelector('.name-pill')).borderTopLeftRadius),
             eraGlow: sel.filter.includes('drop-shadow'), chipGlow: chip.boxShadow.includes('rgba(255, 200, 40') };
  });
  ok(look.wide > 0.85 && look.radius >= 20, 'player names are long rounded fields ' + JSON.stringify(look));
  ok(look.eraGlow, 'selected era glows');
  ok(look.chipGlow, 'selected rounds chip glows');

  // ---- name validation + editing through the circles ----
  await page.click('#btn-add-player');
  ok((await page.textContent('#player-error')).includes('Enter a name'), 'blank name rejected');
  await page.fill('#player-input', 'sarah');
  await page.keyboard.press('Enter');
  ok((await page.textContent('#player-error')).includes('already'), 'duplicate rejected (Enter key adds, never submits)');
  ok(await page.locator('.player-chip').count() === 2, 'duplicate not added');
  await page.fill('#player-input', 'x'.repeat(30));
  await page.click('#btn-add-player');
  ok(!(await page.locator('#player-error').isHidden()), 'too-long name rejected');
  await page.fill('#player-input', 'Zed');
  await page.keyboard.press('Enter');
  ok(await page.locator('.player-chip').count() === 3, 'Enter adds a player');
  // tap a circle -> edit popup
  await page.click('.player-chip:nth-child(3) .player-circle');
  ok(await page.locator('#modal-player').isVisible() && (await page.inputValue('#edit-name')) === 'Zed', 'tapping a circle opens the edit popup');
  await page.fill('#edit-name', 'joe');
  await page.click('#btn-edit-save');
  ok((await page.textContent('#edit-error')).includes('already'), 'rename to an existing name rejected');
  await page.fill('#edit-name', 'Zoe');
  await page.keyboard.press('Enter');
  ok(await page.locator('#modal-player').isHidden(), 'Enter saves the new name');
  ok((await page.locator('.player-chip:nth-child(3) .player-label').textContent()) === 'Zoe' && (await page.locator('.player-chip:nth-child(3) .player-circle').textContent()).trim() === 'Z', 'circle and name updated');
  await page.click('.player-chip:nth-child(3) .player-circle');
  await page.click('#btn-edit-cancel');
  ok(await page.locator('.player-chip').count() === 3, 'cancel keeps the player');
  await page.click('.player-chip:nth-child(3) .player-circle');
  await page.click('#btn-edit-remove');
  ok(await page.locator('.player-chip').count() === 2, 'player removed from the popup');
  // starting needs 2 players
  await page.click('.player-chip:nth-child(2) .player-circle'); await page.click('#btn-edit-remove');
  await page.click('#btn-start');
  ok((await page.textContent('#player-error')).includes('at least 2'), 'start needs two players');
  await page.fill('#player-input', 'Joe'); await page.click('#btn-add-player');
  ok(await page.locator('.player-chip').count() === 2 && await page.locator('#player-error').isHidden(), 'back to two players, error cleared');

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
  ok(await page.locator('.judge-right').count() === 3 && await page.locator('.judge-wrong').count() === 3, 'a tick and a cross for every sound');
  ok(await page.locator('#btn-menu').count() === 1, 'one small menu button');
  for (const gone of ['#btn-hint', '#btn-pass', '#btn-answer', '#btn-correct', '.toolbar']) ok(await page.locator(gone).count() === 0, gone + ' removed');
  const answers = await page.locator('.sound-answer').allTextContents();
  ok(answers.length === 3 && answers.every((t) => t.trim().length > 3), 'host sees an answer under every sound: ' + answers.join(' | '));
  ok(new Set(answers).size === 3, 'three different answers in one turn');
  ok(await page.locator('.judge:enabled').count() === 0, 'tick / cross locked until the sound has been played');
  await page.screenshot({ path: path.join(shotDir, '02-game.png') });

  // ---- sounds: play, playing state, restart, auto-stop at 5 s, then a countdown for the player ----
  await page.evaluate(() => { NTE.CONFIG.ANSWER_SECONDS = 2; });
  await page.click('.sound-btn[data-sound="0"]');
  ok(await page.locator('.sound-row[data-row="0"].playing').count() === 1, 'sound 1 shows playing');
  await page.click('.sound-btn[data-sound="1"]');
  ok(await page.locator('.sound-row.playing').count() === 1 && await page.locator('.sound-row[data-row="1"].playing').count() === 1, 'starting sound 2 stops sound 1');
  ok(await page.locator('#answer-overlay').isHidden(), 'no countdown while a clip is playing');
  await page.screenshot({ path: path.join(shotDir, '03-playing.png') });
  const t0 = Date.now();
  await page.click('.sound-btn[data-sound="1"]');           // restart same sound
  ok(await page.locator('.sound-row[data-row="1"].playing').count() === 1, 'restart keeps playing');
  await page.waitForSelector('.sound-row.playing', { state: 'detached', timeout: 8000 });
  const dur = Date.now() - t0;
  ok(dur > 4400 && dur < 5900, 'sound stops after ~5 s (took ' + dur + ' ms)');
  ok(await page.locator('#answer-overlay').isVisible(), 'answer countdown starts when the clip ends');
  ok((await page.textContent('.sound-row[data-row="1"] .sound-state')).includes('ANSWER'), 'row shows the countdown');
  ok(await page.locator('.sound-row[data-row="1"].answering').count() === 1, 'answering row highlighted');
  await page.screenshot({ path: path.join(shotDir, '03b-answer.png') });
  await page.waitForTimeout(2600);
  ok((await page.textContent('#ao-title')).includes('TIME'), 'time up message');
  ok(await page.locator('#modal-result').isHidden() && (await page.textContent('#score-label')) === 'SCORE 0', 'time up never scores by itself');
  await page.click('.sound-btn[data-sound="0"]');
  ok(await page.locator('#answer-overlay').isHidden(), 'tapping a sound cancels the old countdown');

  // ---- turn 1 (Sarah): host judges each sound; double tap cannot score twice ----
  await page.dblclick('.judge[data-sound="1"][data-judge="correct"]');
  ok((await page.textContent('#score-label')) === 'SCORE 1', '+1 only (double tap blocked)');
  ok(await page.locator('.sound-row[data-row="1"].is-correct').count() === 1, 'sound 2 marked correct');
  ok(await page.locator('.sound-row[data-row="1"] .judge:enabled').count() === 0 && await page.locator('.sound-row[data-row="1"] .sound-btn:enabled').count() === 0, 'judged sound is locked');
  ok(await page.locator('#answer-overlay').isHidden(), 'judging ends the countdown');
  await page.waitForTimeout(5300);                           // let sound 1 finish -> countdown, then judge it incorrect
  await page.click('.judge[data-sound="0"][data-judge="incorrect"]');
  ok((await page.textContent('#score-label')) === 'SCORE 1', 'incorrect adds nothing');
  ok(await page.locator('.sound-row[data-row="0"].is-incorrect').count() === 1, 'sound 1 marked incorrect');
  await page.click('.sound-btn[data-sound="2"]');
  await page.click('.judge[data-sound="2"][data-judge="correct"]');
  await page.waitForSelector('#modal-result:not([hidden])');
  ok((await page.textContent('#result-badge')).startsWith('2 / 3'), 'summary: 2 / 3 correct');
  ok((await page.textContent('#result-points')).startsWith('+2'), '+2 points for the turn');
  ok(await page.locator('#result-list li').count() === 3 && await page.locator('#result-list li.ok').count() === 2, 'summary lists all three sounds');
  ok((await page.textContent('#result-next')).includes('Joe'), 'next up Joe');
  await page.screenshot({ path: path.join(shotDir, '04-result.png') });

  // undo takes back the last sound, then re-judge it
  await page.click('#btn-undo');
  ok(await page.locator('#modal-result').isHidden(), 'undo closes the summary');
  ok((await page.textContent('#turn-name')) === "SARAH'S TURN", 'still Sarah after undo');
  ok((await page.textContent('#score-label')) === 'SCORE 1', 'score restored after undo');
  ok(await page.locator('.sound-row[data-row="2"].judged').count() === 0 && await page.locator('.sound-row[data-row="1"].judged').count() === 1, 'only the last verdict was taken back');
  await page.click('.sound-btn[data-sound="2"]');
  await page.click('.judge[data-sound="2"][data-judge="correct"]');
  await page.waitForSelector('#modal-result:not([hidden])');
  await page.click('#btn-next');
  ok((await page.textContent('#turn-name')) === "JOE'S TURN", 'Joe next');
  ok(await page.locator('.sound-row.judged').count() === 0, 'verdicts cleared for the next player');

  // ---- refresh keeps a half-finished turn ----
  await page.click('.sound-btn[data-sound="0"]');
  await page.click('.judge[data-sound="0"][data-judge="incorrect"]');
  await page.reload();
  await page.waitForSelector('#screen-game:not([hidden])');
  ok((await page.textContent('#turn-name')) === "JOE'S TURN", 'game restored after refresh');
  ok(await page.locator('.sound-row[data-row="0"].is-incorrect').count() === 1, 'verdict restored after refresh');

  // ---- finish Joe's turn (all wrong) ----
  for (const k of [1, 2]) { await page.click('.sound-btn[data-sound="' + k + '"]'); await page.click('.judge[data-sound="' + k + '"][data-judge="incorrect"]'); }
  await page.waitForSelector('#modal-result:not([hidden])');
  ok((await page.textContent('#result-badge')).startsWith('0 / 3'), 'summary: 0 / 3');
  await page.click('#btn-next');

  // ---- round 2: Sarah 3 / 3, Joe 1 / 3 ----
  ok((await page.textContent('#round-label')) === 'ROUND 2 / 2', 'round 2');
  ok((await page.textContent('#turn-name')) === "SARAH'S TURN", 'Sarah again');
  await judgeTurn(['correct', 'correct', 'correct']); await page.click('#btn-next');
  ok((await page.textContent('#turn-name')) === "JOE'S TURN", 'Joe round 2');
  await judgeTurn(['correct', 'incorrect', 'incorrect']);
  ok((await page.textContent('#btn-next')).includes('RESULTS'), 'last turn button says results');
  await page.click('#btn-next');

  // ---- results (Sarah 5 vs Joe 1) ----
  await page.waitForSelector('#screen-results:not([hidden])');
  ok((await page.textContent('#results-winner')) === 'SARAH', 'Sarah wins');
  ok((await page.textContent('#results-kicker')) === 'WINNER!', 'winner kicker');
  ok(await page.locator('.lb-row').count() === 2, 'two leaderboard rows');
  const first = await page.locator('.lb-row').first().innerText();
  ok(/Sarah/.test(first) && /5 pts/.test(first) && /83%/.test(first), 'Sarah row stats: ' + first.replace(/\n/g, ' '));
  const second = await page.locator('.lb-row').nth(1).innerText();
  ok(/Joe/.test(second) && /1 pt/.test(second) && /17%/.test(second), 'Joe row stats: ' + second.replace(/\n/g, ' '));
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
  ok((await page.locator('.player-chip:nth-child(1) .player-label').textContent()) === 'Sarah', 'names remembered on menu');

  // ---- every theme: no horizontal scroll, fixed layout, screenshot ----
  const gens = ['silent', 'boomers', 'genx', 'millennials', 'genz', 'alpha'];
  const fonts = {};
  for (const id of gens) {
    await page.click('.gen-card[data-gen="' + id + '"]');
    await page.click('#btn-start');
    await page.waitForSelector('#screen-game:not([hidden])');
    ok((await page.getAttribute('body', 'data-theme')) === id, 'theme ' + id);
    fonts[id] = await page.evaluate(() => ['body', '.game-title', '.era-label', '.turn-name', '.stat', '.listen-heading', '.sound-name', '.sound-state', '.sound-answer']
      .map((s) => { const c = getComputedStyle(document.querySelector(s)); return s + '|' + c.fontFamily + '|' + c.fontStyle + '|' + c.fontWeight; }).join(';'));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(overflow <= 0, id + ' has no horizontal scroll (overflow ' + overflow + ')');
    const order = await page.evaluate(() => ['.game-title', '.era-label', '.turn-name', '#round-label', '#era-art', '.listen-heading', '.sound-btn[data-sound="0"]', '.sound-btn[data-sound="1"]', '.sound-btn[data-sound="2"]']
      .map((s) => document.querySelector(s).getBoundingClientRect().top));
    ok(order.every((v, i) => i === 0 || v >= order[i - 1]), id + ' layout order preserved');
    const btnH = await page.evaluate(() => [...document.querySelectorAll('.sound-btn, .judge, .menu-btn')].map((b) => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height); }));
    ok(btnH.every((h) => h >= 40), id + ' touch targets >= 40px');
    const fitsApp = await page.evaluate(() => { const a = document.querySelector('#app'); return a.scrollHeight - a.clientHeight; });
    ok(fitsApp <= 0, id + ' gameplay fits one screen (overflow ' + fitsApp + ')');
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
  await judgeTurn(['correct', 'correct', 'correct']); await page.click('#btn-next');
  await judgeTurn(['correct', 'correct', 'correct']); await page.click('#btn-next');
  await page.waitForSelector('#screen-results:not([hidden])');
  ok((await page.textContent('#results-kicker')) === "IT'S A TIE!", 'tie shown');
  ok((await page.textContent('#results-winner')).includes('&'), 'both names shown for tie');
  await page.screenshot({ path: path.join(shotDir, '06-tie.png'), fullPage: true });

  // ---- categories: Sounds / Quotes / Images ----
  async function judgeTurnView(verdicts) {
    for (let k = 0; k < 3; k++) {
      await page.click('.sound-btn[data-sound="' + k + '"]');
      if (await page.locator('#modal-content').isVisible()) await page.click('#btn-cv-close');
      await page.click('.judge[data-sound="' + k + '"][data-judge="' + verdicts[k] + '"]');
    }
    await page.waitForSelector('#modal-result:not([hidden])');
  }
  await page.click('#btn-main-menu');
  ok(await page.locator('.cat-btn').count() === 3, 'three categories under the eras');
  ok((await page.locator('.cat-btn').allTextContents()).map((t) => t.trim()).join('|').includes('Sounds') && await page.locator('.cat-btn.selected').count() === 1, 'Sounds selected by default');
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('.cat-btn.selected')).boxShadow.includes('rgba(255, 200, 40')), 'selected category glows');
  await page.click('.cat-btn[data-cat="quotes"]');
  await page.reload();
  ok(await page.locator('.cat-btn[data-cat="quotes"].selected').count() === 1, 'category remembered after refresh');
  await page.evaluate(() => { NTE.CONFIG.ANSWER_SECONDS = 2; });
  await page.click('#btn-start');
  await page.waitForSelector('#screen-game:not([hidden])');
  ok((await page.textContent('#listen-heading')) === 'READ THE QUOTES', 'quotes heading');
  ok((await page.textContent('.sound-row[data-row="0"] .sound-name')) === 'QUOTE 1', 'rows named QUOTE n');
  const qAnswer = (await page.textContent('.sound-row[data-row="0"] .sound-answer')).replace('🔑', '').trim();
  ok(qAnswer.includes('Quote'), 'host sees the quote answer on the row: ' + qAnswer);
  await page.click('.sound-btn[data-sound="0"]');
  ok(await page.locator('#modal-content').isVisible(), 'tapping a quote shows it to the player');
  const qShown = await page.textContent('#cv-body');
  ok(qShown.includes('Placeholder quote') && !qShown.includes(qAnswer) && !(await page.textContent('#modal-content')).includes(qAnswer), 'quote shown, answer hidden from the player');
  ok((await page.textContent('#cv-count')).includes('answer now'), 'countdown shown with the quote');
  await page.screenshot({ path: path.join(shotDir, '07-quote.png') });
  await page.waitForTimeout(2600);
  ok((await page.textContent('#cv-count')).includes("TIME'S UP") && (await page.textContent('#score-label')) === 'SCORE 0', 'time up on a quote never scores');
  await page.click('#btn-cv-close');
  ok(await page.locator('#modal-content').isHidden() && await page.locator('.sound-row[data-row="0"] .judge:enabled').count() === 2, 'Done closes the view and unlocks the host buttons');
  await page.click('.judge[data-sound="0"][data-judge="correct"]');
  await page.click('.sound-btn[data-sound="1"]'); await page.click('#btn-cv-close'); await page.click('.judge[data-sound="1"][data-judge="incorrect"]');
  await page.click('.sound-btn[data-sound="2"]'); await page.click('#btn-cv-close'); await page.click('.judge[data-sound="2"][data-judge="correct"]');
  await page.waitForSelector('#modal-result:not([hidden])');
  ok((await page.textContent('#result-badge')).startsWith('2 / 3') && (await page.locator('#result-list li').first().textContent()).includes('Quote 1'), 'quote turn summary');
  await page.click('#btn-next');
  await judgeTurnView(['correct', 'correct', 'correct']); await page.click('#btn-next');
  await page.waitForSelector('#screen-results:not([hidden])');
  await page.click('#btn-main-menu');
  await page.click('.cat-btn[data-cat="images"]');
  await page.click('#btn-start');
  await page.waitForSelector('#screen-game:not([hidden])');
  ok((await page.textContent('#listen-heading')) === 'LOOK AT THE IMAGES' && (await page.textContent('.sound-row[data-row="2"] .sound-name')) === 'IMAGE 3', 'images heading and rows');
  await page.click('.sound-btn[data-sound="0"]');
  await page.waitForSelector('#cv-body img.cv-img');
  ok(await page.evaluate(() => { const i = document.querySelector('.cv-img'); return i.complete && i.naturalWidth > 0; }), 'placeholder image renders');
  await page.screenshot({ path: path.join(shotDir, '08-image.png') });
  await page.click('#btn-cv-close');
  await page.click('.judge[data-sound="0"][data-judge="correct"]');
  for (const k of [1, 2]) { await page.click('.sound-btn[data-sound="' + k + '"]'); await page.click('#btn-cv-close'); await page.click('.judge[data-sound="' + k + '"][data-judge="incorrect"]'); }
  await page.waitForSelector('#modal-result:not([hidden])');
  await page.click('#btn-next');
  await judgeTurnView(['incorrect', 'incorrect', 'incorrect']); await page.click('#btn-next');
  await page.waitForSelector('#screen-results:not([hidden])');
  await page.evaluate(() => { NTE.CONFIG.ANSWER_SECONDS = 10; });

  // ---- reset all ----
  await page.click('#btn-main-menu');
  await page.click('#btn-reset-all');
  await page.click('#btn-confirm-yes');
  ok(await page.locator('.player-chip').count() === 0, 'reset clears names');
  const leftovers = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('nameThatEra') && k !== 'nameThatEra.setup.v1'));
  ok(leftovers.length === 0, 'no saved game left');

  ok(errors.length === 0, 'no console/page errors: ' + errors.join(' | '));
  await browser.close();
  console.log('E2E passed: ' + checks + ' checks. Screenshots in ' + shotDir);
})().catch((e) => { console.error(e.message || e); process.exit(1); });
