/*
 * Logic tests for MY GENERATION (no browser needed).   Run:  node logic.test.js
 * Covers validation, deck building, turn order, scoring, double-tap protection, undo, ties,
 * persistence/restore, and that every generation has questions.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = __dirname;
const store = {};
globalThis.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; }
};

['config.js', 'generations.js', 'questions.js', 'quotes.js', 'images.js', 'validation.js',
 'storage.js', 'scoring.js', 'turns.js', 'game.js'].forEach((f) => {
  vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
});
const NTE = globalThis.NTE;

let passed = 0;
function ok(cond, msg) {
  if (!cond) { console.error('FAIL: ' + msg); process.exitCode = 1; throw new Error(msg); }
  passed++;
}
function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), msg + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }

// ---- data ----
eq(NTE.GENERATIONS.length, 6, '6 generations');
ok(!NTE.getGeneration('beta') && !NTE.QUESTIONS.beta, 'Gen Beta removed');
NTE.GENERATIONS.forEach((g) => ok((NTE.QUESTIONS[g.id] || []).length > 0, 'questions for ' + g.id));

// ---- validation ----
let v = NTE.Validate.playerNames(['Sarah', 'Joe']);
ok(v.ok, 'two valid names');
v = NTE.Validate.playerNames(['Sarah']);
ok(!v.ok && v.countError, 'one player rejected');
v = NTE.Validate.playerNames(['Sarah', '  sarah ']);
ok(!v.ok && v.errors[1], 'duplicate (case-insensitive) rejected');
v = NTE.Validate.playerNames(['Sarah', '   ']);
ok(!v.ok && v.errors[1], 'blank rejected');
v = NTE.Validate.playerNames(['A'.repeat(17), 'B']);
ok(!v.ok && v.errors[0], 'too-long rejected');
v = NTE.Validate.playerNames(['Mary  Ann', 'Bo']);
eq(v.clean[0], 'Mary Ann', 'whitespace collapsed');
ok(NTE.Validate.rounds('5').ok && NTE.Validate.rounds(50).ok, 'valid rounds');
['0', '51', '', 'abc', '2.5', '-3'].forEach((r) => ok(!NTE.Validate.rounds(r).ok, 'invalid rounds ' + r));

// ---- single name validation (name box + edit popup) ----
const V = NTE.Validate;
eq(V.singleName('  Sarah  ', [], -1), null, 'valid name');
eq(V.singleName('   ', [], -1), 'Enter a name', 'blank name');
ok(/Max/.test(V.singleName('x'.repeat(40), [], -1)), 'too long');
ok(/already/.test(V.singleName('SARAH', ['Sarah'], -1)), 'duplicate (case-insensitive)');
eq(V.singleName('Sarah', ['Sarah', 'Joe'], 0), null, 'editing a player may keep its own name');
ok(/already/.test(V.singleName('joe', ['Sarah', 'Joe'], 0)), 'editing into another name is rejected');

// ---- deck ----
const deck = NTE.Game.buildDeck('genx', 12);
eq(deck.length, 12, 'one prepared turn per turn');
ok(deck.every((q) => q.items.length === 3), 'three sounds per turn');
ok(deck.every((q) => new Set(q.items.map((i) => i.answer)).size === 3), 'no repeated sound inside one turn');
eq(new Set(deck.slice(0, 3).flatMap((q) => q.items.map((i) => i.answer)).concat(deck[3].items[0].answer)).size >= Math.min(9, NTE.QUESTIONS.genx.length), true, 'first pass draws from the whole list');

// ---- categories ----
for (const cat of ['sounds', 'quotes', 'images']) {
  const d = NTE.Game.buildDeck('genz', 5, cat);
  ok(d.length === 5 && d.every((q) => q.items.length === 3 && q.items.every((i) => i.answer)), cat + ' deck built');
  if (cat === 'quotes') ok(d.every((q) => q.items.every((i) => i.quote)), 'every quote item has its quote text');
}
const cg = NTE.Game.create({ generationId: 'alpha', category: 'quotes', players: ['A', 'B'], rounds: 1 });
eq(cg.category, 'quotes', 'category stored in the game');
eq(NTE.Game.restartSame().category, 'quotes', 'play again keeps the category');
eq(NTE.Game.create({ generationId: 'alpha', category: 'bogus', players: ['A', 'B'], rounds: 1 }).category, 'sounds', 'unknown category falls back to sounds');
ok(NTE.CONFIG.CATEGORIES.map((c) => c.id).join() === 'sounds,quotes,images', 'three categories configured');

// ---- full 3-player, 2-round game (each turn = 3 judged sounds) ----
let s = NTE.Game.create({ generationId: 'millennials', players: ['Ann', 'Ben', 'Cy'], rounds: 2 });
eq(NTE.Turns.totalTurns(s), 6, 'total turns');
eq(s.questions.length, 6, 'one prepared turn per player turn');
const order = [];
// verdicts per turn (3 sounds each)
const verdicts = [
  ['correct', 'correct', 'correct'],      // Ann r1 -> 3
  ['incorrect', 'incorrect', 'incorrect'],// Ben r1 -> 0
  ['correct', 'incorrect', 'correct'],    // Cy r1  -> 2
  ['correct', 'correct', 'incorrect'],    // Ann r2 -> 2
  ['incorrect', 'correct', 'incorrect'],  // Ben r2 -> 1
  ['incorrect', 'incorrect', 'incorrect'] // Cy r2  -> 0
];
for (let i = 0; i < 6; i++) {
  s = NTE.Game.get();
  order.push(NTE.Turns.currentPlayer(s).name + '@' + NTE.Turns.round(s));
  ok(NTE.Game.next() === null, 'cannot skip an unfinished turn ' + i);
  verdicts[i].forEach((vd, k) => {
    const r = NTE.Game.judge(k, vd);
    ok(r !== null && r.complete === (k === 2), 'judge sound ' + k + ' of turn ' + i);
    ok(NTE.Game.judge(k, 'correct') === null, 'double tap on sound ' + k + ' blocked');
  });
  eq(NTE.Game.get().phase, 'result', 'turn complete after three verdicts');
  ok(NTE.Game.judge(0, 'correct') === null, 'no judging in result phase');
  eq(NTE.Game.next(), i === 5 ? 'finished' : 'next', 'advance turn ' + i);
  ok(NTE.Game.next() === null, 'double Next blocked');
}
eq(order, ['Ann@1', 'Ben@1', 'Cy@1', 'Ann@2', 'Ben@2', 'Cy@2'], 'turn order & rounds');
s = NTE.Game.get();
eq(s.status, 'finished', 'game finished');
ok(NTE.Game.judge(0, 'correct') === null, 'no scoring after finish');
const p = s.players;
eq([p[0].score, p[0].correct, p[0].incorrect], [5, 5, 1], 'Ann stats');
eq([p[1].score, p[1].correct, p[1].incorrect], [1, 1, 5], 'Ben stats');
eq([p[2].score, p[2].correct, p[2].incorrect], [2, 2, 4], 'Cy stats');
const board = NTE.Scoring.ranking(p);
eq(board.map((e) => e.player.name + ':' + e.rank + ':' + e.accuracy), ['Ann:1:83', 'Cy:2:33', 'Ben:3:17'], 'ranking + accuracy');
eq(NTE.Scoring.winners(p).map((x) => x.name), ['Ann'], 'single winner');

// ---- persistence ----
const saved = JSON.stringify(NTE.Game.get());
NTE.Game.clear();
ok(NTE.Game.get() === null, 'cleared');
store['nameThatEra.game.v1'] = saved;
ok(NTE.Game.load() && NTE.Game.get().status === 'finished', 'finished game restores after refresh');
store['nameThatEra.game.v1'] = '{"v":1,"bad":true}';
ok(NTE.Game.load() === null, 'corrupt / old-format save discarded');
ok(!('nameThatEra.game.v1' in store), 'corrupt save removed');

// ---- mid-turn restore, undo, sound sources ----
NTE.Game.create({ generationId: 'genz', players: ['X', 'Y'], rounds: 1 });
ok(NTE.Game.soundSources().length === 3 && NTE.Game.soundSources().every((s) => typeof s === 'string' && s), 'three sound sources (archive links or default files)');
ok(NTE.Game.soundStarts().length === 3, 'three clip start offsets');
NTE.Game.judge(1, 'correct');
const midSave = JSON.stringify(NTE.Game.get());
NTE.Game.clear(); store['nameThatEra.game.v1'] = midSave;
ok(NTE.Game.load(), 'mid-turn save restores');
eq(NTE.Game.get().judged, [null, 'correct', null], 'verdicts restored');
eq(NTE.Game.get().players[0].score, 1, 'score after one correct sound');
eq(NTE.Game.undo(), 1, 'undo returns the sound index');
eq([NTE.Game.get().players[0].score, NTE.Game.get().players[0].correct, NTE.Game.get().judged], [0, 0, [null, null, null]], 'undo restored');
ok(NTE.Game.undo() === null, 'nothing left to undo');
NTE.Game.judge(0, 'incorrect'); NTE.Game.judge(1, 'correct'); NTE.Game.judge(2, 'correct');
eq(NTE.Game.get().lastResult.points, 2, 'turn summary points');
eq(NTE.Game.undo(), 2, 'undo from the summary takes back the last sound');
eq(NTE.Game.get().phase, 'turn', 'back to turn phase after undo');
NTE.Game.judge(2, 'incorrect'); NTE.Game.next();
eq(NTE.Game.get().judged, [null, null, null], 'verdicts reset for next turn');
eq(NTE.Turns.currentPlayer(NTE.Game.get()).name, 'Y', 'Y next');
['correct', 'correct', 'correct'].forEach((vd, k) => NTE.Game.judge(k, vd));
eq(NTE.Game.next(), 'finished', 'ends after configured rounds');
eq(NTE.Game.get().players[1].score, 3, 'Y scored a perfect turn');

// custom per-sound audio files
NTE.QUESTIONS.__t = [{ answer: 'A', sound: 'a.mp3' }, { answer: 'B', sound: 'b.mp3' }, { answer: 'C' }];
const cd = NTE.Game.buildDeck('__t', 1);
eq(cd[0].items.map((i) => i.answer).sort(), ['A', 'B', 'C'], 'small list still gives 3 distinct sounds');
delete NTE.QUESTIONS.__t;

// ---- ties ----
const tied = [
  { id: 'a', name: 'A', score: 3, correct: 3, incorrect: 1, hints: 0 },
  { id: 'b', name: 'B', score: 3, correct: 3, incorrect: 1, hints: 1 },
  { id: 'c', name: 'C', score: 1, correct: 1, incorrect: 3, hints: 0 },
  { id: 'd', name: 'D', score: 1, correct: 1, incorrect: 3, hints: 0 }
];
eq(NTE.Scoring.winners(tied).map((x) => x.name), ['A', 'B'], 'two co-winners');
eq(NTE.Scoring.ranking(tied).map((e) => e.rank), [1, 1, 3, 3], 'tie ranks 1,1,3,3');
const zero = tied.map((t) => Object.assign({}, t, { score: 0 }));
eq(NTE.Scoring.winners(zero).length, 4, 'all-zero is a four-way tie');

// ---- scoring rules are configurable ----
NTE.CONFIG.POINTS_CORRECT = 3; NTE.CONFIG.HINT_PENALTY = 1;
eq(NTE.Scoring.pointsFor('correct', false), 3, 'custom points');
eq(NTE.Scoring.pointsFor('correct', true), 2, 'hint penalty (legacy option)');
eq(NTE.Scoring.pointsFor('incorrect', true), 0, 'no negative points');

console.log('All ' + passed + ' checks passed.');
