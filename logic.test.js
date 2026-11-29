/*
 * Logic tests for NAME THAT ERA (no browser needed).   Run:  node logic.test.js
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

['config.js', 'generations.js', 'questions.js', 'validation.js',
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

// ---- deck ----
const deck = NTE.Game.buildDeck('genx', 35);
eq(deck.length, 35, 'deck recycles pool to fill 35 turns');
const first10 = deck.slice(0, 10).map((q) => q.answer);
eq(new Set(first10).size, 10, 'first pass has no repeats');

// ---- full 3-player, 2-round game ----
let s = NTE.Game.create({ generationId: 'millennials', players: ['Ann', 'Ben', 'Cy'], rounds: 2 });
eq(NTE.Turns.totalTurns(s), 6, 'total turns');
eq(s.questions.length, 6, 'one question per turn');
const order = [];
const outcomes = ['correct', 'incorrect', 'correct', 'correct', 'incorrect', 'incorrect'];
for (let i = 0; i < 6; i++) {
  s = NTE.Game.get();
  order.push(NTE.Turns.currentPlayer(s).name + '@' + NTE.Turns.round(s));
  ok(NTE.Game.submit(outcomes[i]) !== null, 'submit turn ' + i);
  ok(NTE.Game.submit('correct') === null, 'double tap blocked turn ' + i);
  ok(NTE.Game.useHint() === null, 'hint blocked in result phase');
  const res = NTE.Game.next();
  eq(res, i === 5 ? 'finished' : 'next', 'advance turn ' + i);
  ok(NTE.Game.next() === null, 'double Next blocked');
}
eq(order, ['Ann@1', 'Ben@1', 'Cy@1', 'Ann@2', 'Ben@2', 'Cy@2'], 'turn order & rounds');
s = NTE.Game.get();
eq(s.status, 'finished', 'game finished');
ok(NTE.Game.submit('correct') === null, 'no scoring after finish');
const p = s.players;
eq([p[0].score, p[0].correct, p[0].incorrect], [2, 2, 0], 'Ann stats');
eq([p[1].score, p[1].correct, p[1].incorrect], [0, 0, 2], 'Ben stats');
eq([p[2].score, p[2].correct, p[2].incorrect], [1, 1, 1], 'Cy stats');
const board = NTE.Scoring.ranking(p);
eq(board.map((e) => e.player.name + ':' + e.rank + ':' + e.accuracy), ['Ann:1:100', 'Cy:2:50', 'Ben:3:0'], 'ranking + accuracy');
eq(NTE.Scoring.winners(p).map((x) => x.name), ['Ann'], 'single winner');

// ---- persistence ----
const saved = JSON.stringify(NTE.Game.get());
NTE.Game.clear();
ok(NTE.Game.get() === null, 'cleared');
store['nameThatEra.game.v1'] = saved;
ok(NTE.Game.load() && NTE.Game.get().status === 'finished', 'finished game restores after refresh');
store['nameThatEra.game.v1'] = '{"v":1,"bad":true}';
ok(NTE.Game.load() === null, 'corrupt save discarded');
ok(!('nameThatEra.game.v1' in store), 'corrupt save removed');

// ---- hints, undo ----
NTE.Game.create({ generationId: 'genz', players: ['X', 'Y'], rounds: 1 });
const h1 = NTE.Game.useHint(); NTE.Game.useHint();
eq(NTE.Game.get().players[0].hints, 1, 'hint counted once per turn');
ok(h1.hint && h1.answer, 'hint payload');
NTE.Game.submit('correct');
eq(NTE.Game.get().players[0].score, 1, 'scored');
ok(NTE.Game.undo(), 'undo ok');
eq([NTE.Game.get().players[0].score, NTE.Game.get().players[0].correct, NTE.Game.get().phase], [0, 0, 'turn'], 'undo restored');
ok(!NTE.Game.undo(), 'undo only once');
NTE.Game.submit('incorrect'); NTE.Game.next();
eq(NTE.Game.get().hintUsedThisTurn, false, 'hint flag reset for next turn');
eq(NTE.Turns.currentPlayer(NTE.Game.get()).name, 'Y', 'Y next');
NTE.Game.submit('incorrect');
eq(NTE.Game.next(), 'finished', 'ends after configured rounds');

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
eq(NTE.Scoring.pointsFor('correct', true), 2, 'hint penalty');
eq(NTE.Scoring.pointsFor('incorrect', true), 0, 'no negative points');

console.log('All ' + passed + ' checks passed.');
