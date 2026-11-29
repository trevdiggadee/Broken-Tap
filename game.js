/*
 * GAME STATE — the single source of truth for an active game, persisted to localStorage
 * after every change so an accidental refresh never loses progress.
 *
 * state = {
 *   v, status: 'playing' | 'finished',
 *   phase: 'turn' | 'result',          // 'result' = turn submitted, waiting for "Next player"
 *   generationId, rounds, turnIndex,   // turnIndex counts every turn across all players (0-based)
 *   players: [{ id, name, score, correct, incorrect, hints }],
 *   questions: [{ answer, hint, sounds }],   // one prepared entry per turn (rounds x players)
 *   hintUsedThisTurn, lastResult: { turnIndex, playerId, outcome, points, hintUsed } | null
 * }
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});
  const CFG = NTE.CONFIG;
  const KEY = CFG.STORAGE_KEYS.game;
  const STATE_VERSION = 1;

  let state = null;

  // ---------- question deck ----------
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function normaliseQuestion(q) {
    const sounds = Array.isArray(q.sounds) && q.sounds.length === CFG.SOUND_COUNT &&
      q.sounds.every(function (s) { return typeof s === 'string' && s; }) ? q.sounds.slice() : null;
    return { answer: String(q.answer), hint: String(q.hint || ''), sounds: sounds };
  }

  /** Build `count` questions for a generation; reshuffles and reuses the pool if it runs out. */
  function buildDeck(generationId, count) {
    const pool = (NTE.QUESTIONS[generationId] || []).filter(function (q) { return q && q.answer; });
    if (!pool.length) throw new Error('No questions found for "' + generationId + '" in questions.js');
    const deck = [];
    let last = null;
    while (deck.length < count) {
      const batch = shuffle(pool.slice());
      if (last && batch.length > 1 && batch[0] === last) { const t = batch[0]; batch[0] = batch[1]; batch[1] = t; }
      for (let i = 0; i < batch.length && deck.length < count; i++) {
        deck.push(normaliseQuestion(batch[i]));
        last = batch[i];
      }
    }
    return deck;
  }

  // ---------- persistence ----------
  function save() { if (state) NTE.Storage.save(KEY, state); }

  function isValidState(s) {
    return !!s && s.v === STATE_VERSION &&
      (s.status === 'playing' || s.status === 'finished') &&
      (s.phase === 'turn' || s.phase === 'result') &&
      NTE.getGeneration(s.generationId) &&
      Number.isInteger(s.rounds) && s.rounds >= 1 &&
      Number.isInteger(s.turnIndex) && s.turnIndex >= 0 &&
      Array.isArray(s.players) && s.players.length >= CFG.MIN_PLAYERS &&
      s.players.every(function (p) {
        return p && typeof p.name === 'string' && [p.score, p.correct, p.incorrect, p.hints].every(Number.isFinite);
      }) &&
      Array.isArray(s.questions) && s.questions.length === s.rounds * s.players.length &&
      s.turnIndex <= s.questions.length - 1;
  }

  function load() {
    const saved = NTE.Storage.load(KEY);
    if (isValidState(saved)) { state = saved; return state; }
    if (saved) NTE.Storage.remove(KEY);
    state = null;
    return null;
  }

  function clear() { state = null; NTE.Storage.remove(KEY); }
  function get() { return state; }

  // ---------- lifecycle ----------
  /** Start a new game. opts = { generationId, players: [names], rounds }. Throws on invalid input. */
  function create(opts) {
    if (!NTE.getGeneration(opts.generationId)) throw new Error('Pick a generation');
    const pv = NTE.Validate.playerNames(opts.players || []);
    if (!pv.ok) throw new Error(pv.countError || 'Check the player names');
    const rv = NTE.Validate.rounds(opts.rounds);
    if (!rv.ok) throw new Error(rv.error);

    state = {
      v: STATE_VERSION,
      status: 'playing',
      phase: 'turn',
      generationId: opts.generationId,
      rounds: rv.value,
      turnIndex: 0,
      players: pv.clean.map(function (name, i) {
        return { id: 'p' + i, name: name, score: 0, correct: 0, incorrect: 0, hints: 0 };
      }),
      questions: buildDeck(opts.generationId, rv.value * pv.clean.length),
      hintUsedThisTurn: false,
      lastResult: null
    };
    save();
    return state;
  }

  /** New game with the same players, generation and rounds (fresh question order, scores reset). */
  function restartSame() {
    if (!state) return null;
    return create({
      generationId: state.generationId,
      players: state.players.map(function (p) { return p.name; }),
      rounds: state.rounds
    });
  }

  // ---------- turn actions ----------
  function currentQuestion() { return state ? state.questions[state.turnIndex] : null; }

  /** The three audio sources for the current turn (question override or the defaults). */
  function soundSources() {
    const q = currentQuestion();
    return (q && q.sounds) ? q.sounds : CFG.DEFAULT_SOUND_FILES.slice();
  }

  /** Open the hint: counts once per turn for the current player. Returns { hint, answer, hintsUsed } or null. */
  function useHint() {
    if (!state || state.status !== 'playing' || state.phase !== 'turn') return null;
    const player = NTE.Turns.currentPlayer(state);
    if (!state.hintUsedThisTurn) {
      state.hintUsedThisTurn = true;
      player.hints += 1;
      save();
    }
    const q = currentQuestion();
    return { hint: q.hint, answer: q.answer, hintsUsed: player.hints };
  }

  /**
   * Submit the current turn as 'correct' or 'incorrect'. Only accepted while phase === 'turn',
   * so double taps / repeated calls can never score twice. Returns the result record or null.
   */
  function submit(outcome) {
    if (!state || state.status !== 'playing' || state.phase !== 'turn') return null;
    if (outcome !== 'correct' && outcome !== 'incorrect') return null;
    const player = NTE.Turns.currentPlayer(state);
    const points = NTE.Scoring.apply(player, outcome, state.hintUsedThisTurn);
    state.lastResult = {
      turnIndex: state.turnIndex,
      playerId: player.id,
      outcome: outcome,
      points: points,
      hintUsed: state.hintUsedThisTurn
    };
    state.phase = 'result';
    save();
    return state.lastResult;
  }

  /** Take back the submitted turn (only while the result popup is showing). */
  function undo() {
    if (!state || state.status !== 'playing' || state.phase !== 'result' || !state.lastResult) return false;
    const rec = state.lastResult;
    const player = state.players.find(function (p) { return p.id === rec.playerId; });
    if (!player) return false;
    NTE.Scoring.revert(player, rec);
    state.lastResult = null;
    state.phase = 'turn';
    save();
    return true;
  }

  /** Move on after the result popup. Returns 'next' | 'finished' | null. */
  function next() {
    if (!state || state.status !== 'playing' || state.phase !== 'result') return null;
    state.lastResult = null;
    state.hintUsedThisTurn = false;
    state.phase = 'turn';
    if (NTE.Turns.isLastTurn(state)) {
      state.status = 'finished';
      save();
      return 'finished';
    }
    state.turnIndex += 1;
    save();
    return 'next';
  }

  NTE.Game = {
    create: create, restartSame: restartSame, load: load, clear: clear, get: get,
    currentQuestion: currentQuestion, soundSources: soundSources,
    useHint: useHint, submit: submit, undo: undo, next: next,
    buildDeck: buildDeck
  };
})(typeof window !== 'undefined' ? window : globalThis);
