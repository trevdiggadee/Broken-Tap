/*
 * GAME STATE — the single source of truth for an active game, persisted to localStorage
 * after every change so an accidental refresh never loses progress.
 *
 * A turn = one player hears THREE sounds; the host judges each sound correct / incorrect (1 point each).
 *
 * state = {
 *   v, status: 'playing' | 'finished',
 *   phase: 'turn' | 'result',          // 'result' = all three sounds judged, waiting for "Next player"
 *   generationId, category,            // category: 'sounds' | 'quotes' | 'images'
 *   rounds, turnIndex,   // turnIndex counts every turn across all players (0-based)
 *   players: [{ id, name, score, correct, incorrect, hints }],     // hints is legacy and always 0
 *   questions: [{ items: [{ answer, hint, sound, quote, image } x3] }],          // one prepared turn per (round x player)
 *   judged: [null|'correct'|'incorrect' x3],                       // this turn's verdicts per sound
 *   order: [soundIndex, ...],                                      // order judged (for undo)
 *   lastResult: { turnIndex, playerId, correct, points } | null    // set when the turn is complete
 * }
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});
  const CFG = NTE.CONFIG;
  const KEY = CFG.STORAGE_KEYS.game;
  const STATE_VERSION = 2;

  let state = null;

  // ---------- question deck ----------
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function normaliseItem(q) {
    const str = function (v) { return (typeof v === 'string' && v) ? v : null; };
    return { answer: String(q.answer), hint: String(q.hint || ''), sound: str(q.sound), start: Math.max(0, Number(q.start) || 0), quote: str(q.quote), image: str(q.image) };
  }

  /**
   * Build `turns` turns for a generation. Each turn holds SOUND_COUNT different items drawn from the
   * era's list; the list is reshuffled and reused when it runs out (never repeating inside one turn).
   */
  function poolFor(category) { return category === 'quotes' ? NTE.QUOTES : category === 'images' ? NTE.IMAGES : NTE.QUESTIONS; }
  function validCategory(c) { return CFG.CATEGORIES.some(function (x) { return x.id === c; }) ? c : CFG.DEFAULT_CATEGORY; }

  function buildDeck(generationId, turns, category) {
    const cat = validCategory(category);
    const pool = ((poolFor(cat) || {})[generationId] || []).filter(function (q) { return q && q.answer && (cat !== 'quotes' || q.quote); });
    if (!pool.length) throw new Error('No ' + cat + ' found for "' + generationId + '" — check the ' + (cat === 'sounds' ? 'questions' : cat) + '.js file');
    const per = CFG.SOUND_COUNT;
    const deck = [];
    let bag = [];
    for (let t = 0; t < turns; t++) {
      const items = [];
      while (items.length < per) {
        if (!bag.length) bag = shuffle(pool.slice());
        // prefer an item not already in this turn (only matters when the list is tiny)
        let k = bag.findIndex(function (cand) { return items.every(function (it) { return it.src !== cand; }); });
        if (k < 0) k = 0;
        const cand = bag.splice(k, 1)[0];
        const item = normaliseItem(cand);
        item.src = cand;
        items.push(item);
      }
      deck.push({ items: items.map(function (it) { return { answer: it.answer, hint: it.hint, sound: it.sound, start: it.start, quote: it.quote, image: it.image }; }) });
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
      s.questions.every(function (q) { return q && Array.isArray(q.items) && q.items.length === CFG.SOUND_COUNT; }) &&
      Array.isArray(s.judged) && s.judged.length === CFG.SOUND_COUNT &&
      s.judged.every(function (j) { return j === null || j === 'correct' || j === 'incorrect'; }) &&
      Array.isArray(s.order) &&
      s.turnIndex <= s.questions.length - 1;
  }

  function load() {
    const saved = NTE.Storage.load(KEY);
    if (isValidState(saved)) { state = saved; state.category = validCategory(state.category); return state; }
    if (saved) NTE.Storage.remove(KEY);
    state = null;
    return null;
  }

  function clear() { state = null; NTE.Storage.remove(KEY); }
  function get() { return state; }

  function blankJudged() { const a = []; for (let i = 0; i < CFG.SOUND_COUNT; i++) a.push(null); return a; }

  // ---------- lifecycle ----------
  /** Start a new game. opts = { generationId, category, players: [names], rounds }. Throws on invalid input. */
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
      category: validCategory(opts.category),
      rounds: rv.value,
      turnIndex: 0,
      players: pv.clean.map(function (name, i) {
        return { id: 'p' + i, name: name, score: 0, correct: 0, incorrect: 0, hints: 0 };
      }),
      questions: buildDeck(opts.generationId, rv.value * pv.clean.length, opts.category),
      judged: blankJudged(),
      order: [],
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
      category: state.category,
      players: state.players.map(function (p) { return p.name; }),
      rounds: state.rounds
    });
  }

  // ---------- turn actions ----------
  function currentQuestion() { return state ? state.questions[state.turnIndex] : null; }

  /** The audio source for each of the three sounds this turn (own file or the default sound-1/2/3). */
  function soundStarts() {
    const q = currentQuestion();
    return CFG.DEFAULT_SOUND_FILES.map(function (def, i) { return (q && q.items[i] && q.items[i].sound && q.items[i].start) || 0; });
  }

  function soundSources() {
    const q = currentQuestion();
    return CFG.DEFAULT_SOUND_FILES.map(function (def, i) { return (q && q.items[i] && q.items[i].sound) || def; });
  }

  /**
   * Judge one sound of the current turn as 'correct' or 'incorrect'. Each sound can be judged once
   * (repeat taps are ignored), so double taps can never score twice. When the third sound is judged
   * the turn is complete (phase 'result'). Returns { index, outcome, points, complete } or null.
   */
  function judge(index, outcome) {
    if (!state || state.status !== 'playing' || state.phase !== 'turn') return null;
    if (outcome !== 'correct' && outcome !== 'incorrect') return null;
    if (!Number.isInteger(index) || index < 0 || index >= CFG.SOUND_COUNT || state.judged[index] !== null) return null;
    const player = NTE.Turns.currentPlayer(state);
    const points = NTE.Scoring.apply(player, outcome, false);
    state.judged[index] = outcome;
    state.order.push(index);
    const complete = state.judged.every(function (j) { return j !== null; });
    if (complete) {
      const right = state.judged.filter(function (j) { return j === 'correct'; }).length;
      state.lastResult = {
        turnIndex: state.turnIndex,
        playerId: player.id,
        correct: right,
        points: right * NTE.Scoring.pointsFor('correct', false) + (CFG.SOUND_COUNT - right) * NTE.Scoring.pointsFor('incorrect', false)
      };
      state.phase = 'result';
    }
    save();
    return { index: index, outcome: outcome, points: points, complete: complete };
  }

  /** Take back the most recently judged sound (also works from the turn-summary popup). Returns its index or null. */
  function undo() {
    if (!state || state.status !== 'playing' || !state.order.length) return null;
    const index = state.order.pop();
    const outcome = state.judged[index];
    const player = NTE.Turns.currentPlayer(state);
    NTE.Scoring.revert(player, { outcome: outcome, points: NTE.Scoring.pointsFor(outcome, false) });
    state.judged[index] = null;
    state.lastResult = null;
    state.phase = 'turn';
    save();
    return index;
  }

  /** Move on after the turn summary. Returns 'next' | 'finished' | null. */
  function next() {
    if (!state || state.status !== 'playing' || state.phase !== 'result') return null;
    state.lastResult = null;
    state.judged = blankJudged();
    state.order = [];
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
    currentQuestion: currentQuestion, soundSources: soundSources, soundStarts: soundStarts,
    judge: judge, undo: undo, next: next,
    buildDeck: buildDeck, validCategory: validCategory
  };
})(typeof window !== 'undefined' ? window : globalThis);
