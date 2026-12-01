/*
 * UI CONTROLLER — menu, gameplay, modals and results screens.
 * Game rules live in game.js / scoring.js / turns.js; this file only reads state and draws it.
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});
  const CFG = NTE.CONFIG;
  const Game = NTE.Game;
  const Turns = NTE.Turns;
  const Validate = NTE.Validate;
  const SETUP_KEY = CFG.STORAGE_KEYS.setup;

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  const reducedMotion = function () { return g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches; };

  // =====================================================================
  //  MENU SETUP STATE (saved separately so names survive a refresh)
  // =====================================================================
  function defaultSetup() {
    return { generationId: 'genx', players: ['', ''], roundsChoice: CFG.DEFAULT_ROUNDS, customRounds: '' };
  }

  function loadSetup() {
    const base = defaultSetup();
    const s = NTE.Storage.load(SETUP_KEY);
    if (!s || typeof s !== 'object') return base;
    if (NTE.getGeneration(s.generationId)) base.generationId = s.generationId;
    if (Array.isArray(s.players) && s.players.length >= CFG.MIN_PLAYERS && s.players.length <= CFG.MAX_PLAYERS) {
      base.players = s.players.map(function (n) { return String(n == null ? '' : n).slice(0, CFG.MAX_NAME_LENGTH + 10); });
    }
    if (s.roundsChoice === 'custom' || CFG.ROUND_PRESETS.indexOf(s.roundsChoice) !== -1) base.roundsChoice = s.roundsChoice;
    if (typeof s.customRounds === 'string') base.customRounds = s.customRounds.replace(/\D/g, '').slice(0, 2);
    return base;
  }

  let setup = loadSetup();
  function saveSetup() { NTE.Storage.save(SETUP_KEY, setup); }

  // =====================================================================
  //  SCREENS & MODALS
  // =====================================================================
  function showScreen(name) {
    ['menu', 'game', 'results'].forEach(function (n) { $('#screen-' + n).hidden = n !== name; });
    document.body.setAttribute('data-screen', name);
    seq = null;
    if (name !== 'game' && NTE.AnswerTimer) NTE.AnswerTimer.cancel();
    NTE.Sound.stopAll();
    g.scrollTo(0, 0);
  }

  const modalStack = [];
  let confirmResolver = null;

  function focusables(root) {
    return $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', root)
      .filter(function (el) { return !el.disabled && !el.hidden && el.offsetParent !== null; });
  }

  function openModal(id, focusSelector) {
    const m = $('#' + id);
    if (!m || !m.hidden) return;
    m.hidden = false;
    modalStack.push({ id: id, opener: document.activeElement });
    document.body.classList.add('modal-open');
    const target = (focusSelector && $(focusSelector, m)) || $('[data-autofocus]', m) || focusables(m)[0];
    if (target) target.focus();
  }

  function closeModal(id) {
    const m = $('#' + id);
    if (!m || m.hidden) return;
    m.hidden = true;
    const idx = modalStack.map(function (e) { return e.id; }).lastIndexOf(id);
    const entry = idx >= 0 ? modalStack.splice(idx, 1)[0] : null;
    if (!modalStack.length) document.body.classList.remove('modal-open');
    if (entry && entry.opener && document.contains(entry.opener) && typeof entry.opener.focus === 'function') {
      try { entry.opener.focus(); } catch (e) { /* ignore */ }
    }
  }

  function dismissTop() {
    const top = modalStack[modalStack.length - 1];
    if (!top) return;
    const m = $('#' + top.id);
    if (!m || m.dataset.dismiss !== 'true') return;
    if (top.id === 'modal-confirm') settleConfirm(false); else closeModal(top.id);
  }

  /** Themed yes/no confirmation. Resolves true only when the player taps the confirm button. */
  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      if (confirmResolver) { const prev = confirmResolver; confirmResolver = null; prev(false); }
      confirmResolver = resolve;
      $('#confirm-title').textContent = opts.title;
      $('#confirm-message').textContent = opts.message;
      const yes = $('#btn-confirm-yes');
      yes.textContent = opts.yes;
      yes.className = 'btn ' + (opts.danger === false ? 'btn-primary' : 'btn-danger');
      $('#btn-confirm-no').textContent = opts.no || 'Cancel';
      closeModal('modal-confirm');
      openModal('modal-confirm', '#btn-confirm-no');
    });
  }

  function settleConfirm(value) {
    if (!confirmResolver) return;
    const resolve = confirmResolver;
    confirmResolver = null;
    closeModal('modal-confirm');
    resolve(value);
  }

  function bindModalGlobals() {
    document.addEventListener('keydown', function (e) {
      if (!modalStack.length) return;
      if (e.key === 'Escape') { e.preventDefault(); dismissTop(); return; }
      if (e.key === 'Tab') {                       // keep focus inside the top-most modal
        const m = $('#' + modalStack[modalStack.length - 1].id);
        const f = focusables(m);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        else if (!m.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      }
    });
    $$('.modal').forEach(function (m) {
      m.addEventListener('click', function (e) {   // tap on the dark backdrop
        if (e.target === m && m.dataset.dismiss === 'true') {
          if (m.id === 'modal-confirm') settleConfirm(false); else closeModal(m.id);
        }
      });
    });
    $('#btn-confirm-yes').addEventListener('click', function () { settleConfirm(true); });
    $('#btn-confirm-no').addEventListener('click', function () { settleConfirm(false); });
  }

  // =====================================================================
  //  MENU SCREEN
  // =====================================================================
  function showMenu() {
    NTE.Themes.apply(NTE.getGeneration(setup.generationId));
    NTE.Themes.renderArt(NTE.getGeneration(setup.generationId), $('#menu-art'), 'm-');
    renderGenerations();
    renderPlayers();
    renderRounds();
    clearErrors();
    showScreen('menu');
  }

  function clearErrors() {
    ['#player-error', '#rounds-error', '#form-error'].forEach(function (s) { const el = $(s); el.hidden = true; el.textContent = ''; });
    $$('.player-row').forEach(function (row) { setRowError(row, null); });
  }

  function showError(sel, msg) {
    const el = $(sel);
    el.textContent = msg || '';
    el.hidden = !msg;
  }

  // ----- generations -----
  function renderGenerations() {
    const grid = $('#gen-grid');
    grid.textContent = '';
    NTE.GENERATIONS.forEach(function (gen) {
      const selected = gen.id === setup.generationId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gen-card' + (selected ? ' selected' : '');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(selected));
      btn.dataset.gen = gen.id;
      const orb = document.createElement('span'); orb.className = 'gen-orb'; orb.setAttribute('aria-hidden', 'true'); orb.textContent = gen.emoji;
      const name = document.createElement('span'); name.className = 'gen-name'; name.textContent = gen.short || gen.name;
      const years = document.createElement('span'); years.className = 'gen-years'; years.textContent = gen.years;
      btn.setAttribute('aria-label', gen.name + ', ' + gen.years);
      btn.append(orb, name, years);
      btn.addEventListener('click', function () {
        setup.generationId = gen.id;
        saveSetup();
        NTE.Themes.apply(gen);
        NTE.Themes.renderArt(gen, $('#menu-art'), 'm-');
        updateStartSub();
        paintTagline();
        $$('.gen-card', grid).forEach(function (c) {
          const on = c.dataset.gen === gen.id;
          c.classList.toggle('selected', on);
          c.setAttribute('aria-checked', String(on));
        });
      });
      grid.appendChild(btn);
    });
    paintTagline();
  }

  /** Small caption above the era grid: the selected era's tagline. */
  function paintTagline() {
    const gen = NTE.getGeneration(setup.generationId);
    $('#gen-tagline').textContent = gen ? gen.tagline : '';
  }

  // ----- players -----
  function setRowError(row, msg) {
    const input = $('input', row);
    const err = $('.field-error', row);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    row.classList.toggle('invalid', !!msg);
    err.textContent = msg || '';
    err.hidden = !msg;
  }

  function renderPlayers() {
    const list = $('#player-list');
    list.textContent = '';
    setup.players.forEach(function (name, i) {
      const li = document.createElement('li');
      li.className = 'player-row';
      const badge = document.createElement('span'); badge.className = 'player-badge'; badge.setAttribute('aria-hidden', 'true');
      badge.style.setProperty('--h', String((i * 47 + 200) % 360));
      paintBadge(badge, name, i);
      const input = document.createElement('input');
      input.type = 'text'; input.className = 'input'; input.value = name;
      input.maxLength = CFG.MAX_NAME_LENGTH + 4;     // validation reports the exact limit
      input.placeholder = 'Player ' + (i + 1);
      input.setAttribute('aria-label', 'Player ' + (i + 1) + ' name');
      input.setAttribute('autocomplete', 'off');
      input.setAttribute('autocapitalize', 'words');
      input.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();                                   // Enter = next player field (or close the keyboard)
        const inputs = $$('.player-row input');
        const next = inputs[inputs.indexOf ? inputs.indexOf(input) + 1 : i + 1];
        if (next) next.focus(); else input.blur();
      });
      input.addEventListener('input', function () {
        setup.players[i] = input.value;
        paintBadge(badge, input.value, i);
        saveSetup();
        if (li.classList.contains('invalid')) setRowError(li, null);
        showError('#player-error', '');
      });
      const remove = document.createElement('button');
      remove.type = 'button'; remove.className = 'icon-btn';
      remove.setAttribute('aria-label', 'Remove player ' + (i + 1));
      remove.textContent = '✕';
      remove.disabled = setup.players.length <= CFG.MIN_PLAYERS;
      remove.addEventListener('click', function () {
        if (setup.players.length <= CFG.MIN_PLAYERS) return;
        setup.players.splice(i, 1);
        saveSetup();
        renderPlayers();
        renderRoundsSummary();
      });
      const err = document.createElement('p'); err.className = 'field-error'; err.hidden = true; err.setAttribute('role', 'alert');
      li.append(badge, input, remove, err);
      list.appendChild(li);
    });
    $('#btn-add-player').disabled = setup.players.length >= CFG.MAX_PLAYERS;
    $('#player-count').textContent = setup.players.length + '/' + CFG.MAX_PLAYERS;
    renderRoundsSummary();
  }

  /** Player avatar: first letter of the name (or the player number while it's empty). */
  function paintBadge(badge, name, index) {
    const clean = Validate.cleanName(name);
    badge.textContent = clean ? Array.from(clean)[0].toUpperCase() : String(index + 1);
  }

  function addPlayer() {
    if (setup.players.length >= CFG.MAX_PLAYERS) return;
    setup.players.push('');
    saveSetup();
    renderPlayers();
    const inputs = $$('.player-row input');
    inputs[inputs.length - 1].focus();
  }

  // ----- rounds -----
  function renderRounds() {
    const chips = $('#round-chips');
    chips.textContent = '';
    CFG.ROUND_PRESETS.forEach(function (value) {
      const on = setup.roundsChoice === value;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (on ? ' selected' : '');
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(on));
      b.textContent = String(value);
      b.addEventListener('click', function () {
        setup.roundsChoice = value;
        saveSetup();
        renderRounds();
      });
      chips.appendChild(b);
    });
    const input = $('#custom-rounds');
    const custom = setup.roundsChoice === 'custom';
    input.classList.toggle('selected', custom);
    if (input.value !== setup.customRounds) input.value = setup.customRounds;
    showError('#rounds-error', '');
    renderRoundsSummary();
  }

  function selectedRounds() {
    return setup.roundsChoice === 'custom' ? Validate.rounds(setup.customRounds) : { ok: true, value: setup.roundsChoice, error: null };
  }

  /** Live summary under START: players · rounds · era. */
  function updateStartSub() {
    const r = selectedRounds();
    const sub = $('#start-sub');
    if (!sub) return;
    if (!r.ok) { sub.textContent = ''; return; }
    const gen = NTE.getGeneration(setup.generationId);
    sub.textContent = setup.players.length + ' players · ' + r.value + ' rounds · ' + gen.short;
  }

  function renderRoundsSummary() {
    const r = selectedRounds();
    const el = $('#rounds-summary');
    if (!r.ok) { el.textContent = ''; $('#start-sub').textContent = ''; return; }
    const n = setup.players.length;
    updateStartSub();
    el.textContent = r.value + ' round' + (r.value === 1 ? '' : 's') + ' × ' + n + ' players = ' + (r.value * n) + ' turns';
  }

  // ----- start -----
  function onStart(e) {
    e.preventDefault();
    clearErrors();
    const pv = Validate.playerNames(setup.players);
    const rv = selectedRounds();
    let firstBad = null;

    $$('.player-row').forEach(function (row, i) {
      setRowError(row, pv.errors[i]);
      if (pv.errors[i] && !firstBad) firstBad = $('input', row);
    });
    if (pv.countError) showError('#player-error', pv.countError);
    if (!rv.ok) { showError('#rounds-error', rv.error); if (!firstBad) firstBad = $('#custom-rounds'); }

    if (!pv.ok || !rv.ok) {
      if (firstBad) firstBad.focus();
      return;
    }

    try {
      Game.create({ generationId: setup.generationId, players: pv.clean, rounds: rv.value });
    } catch (err) {
      showError('#form-error', err.message || 'Could not start the game');
      return;
    }
    setup.players = pv.clean.slice();
    saveSetup();
    renderGame();
    showScreen('game');
  }

  async function resetAllData() {
    const yes = await confirmDialog({
      title: 'Reset everything?',
      message: 'This deletes the saved game, player names and settings on this device.',
      yes: 'YES, RESET'
    });
    if (!yes) return;
    closeModal('modal-menu');
    closeModal('modal-result');
    Game.clear();
    NTE.Storage.remove(SETUP_KEY);
    setup = defaultSetup();
    showMenu();
  }

  // =====================================================================
  //  GAMEPLAY SCREEN
  // =====================================================================
  function renderGame() {
    const s = Game.get();
    if (!s) { showMenu(); return; }
    const gen = NTE.getGeneration(s.generationId);
    const player = Turns.currentPlayer(s);

    seq = null;
    NTE.Sound.stopAll();
    NTE.AnswerTimer.cancel();
    NTE.Themes.apply(gen);
    NTE.Themes.renderArt(gen, $('#era-draw'));

    $('#era-label').textContent = (gen.name + ' · ' + gen.years).toUpperCase();
    const turn = $('#turn-name');
    turn.textContent = (player.name + "'s turn").toUpperCase();
    turn.classList.toggle('long', turn.textContent.length > 16);
    turn.classList.remove('pop'); void turn.offsetWidth; turn.classList.add('pop');   // restart the little entrance animation
    $('#round-label').textContent = 'ROUND ' + Turns.round(s) + ' / ' + s.rounds;
    $('#score-label').textContent = 'SCORE ' + player.score;

    NTE.Sound.setSources(Game.soundSources());
    $$('.sound-row').forEach(function (row, i) { row.classList.remove('played'); paintSound(i, false); });
    renderBoard();

    if (s.phase === 'result') showResultModal(); else closeModal('modal-result');
  }

  // ----- the three sound rows -----
  const soundTicks = {};
  const rowOf = function (i) { return $('.sound-row[data-row="' + i + '"]'); };

  /** Paint one row from the game state + play state: answer text, verdict, which buttons are enabled. */
  function paintSound(i, playing) {
    const row = rowOf(i);
    const s = Game.get();
    if (!row || !s) return;
    const btn = $('.sound-btn', row);
    const stateEl = $('.sound-state', row);
    const verdict = s.judged[i];
    clearInterval(soundTicks[i]);
    row.classList.remove('playing');
    row.classList.toggle('judged', !!verdict);
    row.classList.toggle('is-correct', verdict === 'correct');
    row.classList.toggle('is-incorrect', verdict === 'incorrect');
    row.classList.toggle('answering', !!seq && seq.index === i && seq.phase === 'answer');

    const q = Game.currentQuestion();
    $('.sound-answer', row).textContent = q ? '🔑 ' + q.items[i].answer : '';

    if (playing) {
      void row.offsetWidth;                       // reflow restarts the progress bar
      row.classList.add('playing', 'played');
      const end = Date.now() + CFG.SOUND_DURATION_MS;
      const tick = function () { stateEl.textContent = 'PLAYING · ' + Math.max(0, Math.ceil((end - Date.now()) / 1000)) + 's'; };
      tick();
      soundTicks[i] = setInterval(tick, 250);
    } else if (verdict) {
      stateEl.textContent = verdict === 'correct' ? 'CORRECT ✔' : 'INCORRECT ✖';
    } else {
      stateEl.textContent = row.classList.contains('played') ? 'TAP TO REPLAY' : 'TAP TO PLAY';
    }
    btn.setAttribute('aria-pressed', String(!!playing));
    btn.disabled = !!verdict || s.phase !== 'turn';
    const canJudge = !verdict && s.phase === 'turn' && row.classList.contains('played');
    $$('.judge', row).forEach(function (j) {
      j.disabled = !canJudge;
      j.classList.toggle('chosen', verdict === j.dataset.judge);
    });
  }

  function paintAllRows() { $$('.sound-row').forEach(function (r, i) { paintSound(i, NTE.Sound.isPlaying(i)); }); }

  // Sequence for one tapped sound:  play the 5-second clip  ->  answer countdown (ticking)  ->  host judges.
  let seq = null;      // { index, phase: 'starting' | 'clip' | 'answer' }

  function onSoundTap(i) {
    const s = Game.get();
    if (!s || s.phase !== 'turn' || s.judged[i] !== null) return;
    NTE.AnswerTimer.cancel();                         // replaying / switching sounds ends any answer window
    try { NTE.Synth.getContext(); } catch (e) {}      // unlock audio inside this tap so ticks and jingles can play later
    seq = { index: i, phase: 'starting' };
    NTE.Sound.play(i);
    if (seq && seq.index === i && seq.phase === 'starting') {
      seq.phase = 'clip';
      if (!NTE.Sound.isPlaying(i)) beginAnswer(i);    // clip could not start at all: go straight to the countdown
    }
  }

  function onSoundChange(i, playing) {
    paintSound(i, playing);
    if (!playing && seq && seq.index === i && seq.phase === 'clip' && !document.hidden && document.body.dataset.screen === 'game') {
      beginAnswer(i);                                 // the clip finished by itself -> player's turn to answer
    }
  }

  function beginAnswer(i) {
    seq = { index: i, phase: 'answer' };
    paintSound(i, false);
    NTE.AnswerTimer.start({ isPaused: function () { return modalStack.length > 0; } });
  }

  function bindSoundButtons() {
    $$('.sound-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { onSoundTap(parseInt(btn.dataset.sound, 10)); });
    });
    $$('.judge').forEach(function (btn) {
      btn.addEventListener('click', function () { onJudge(parseInt(btn.dataset.sound, 10), btn.dataset.judge); });
    });
    NTE.Sound.onChange(onSoundChange);
  }

  // ----- host verdict: tick / cross per sound -----
  function onJudge(i, outcome) {
    const r = Game.judge(i, outcome);
    if (!r) return;
    seq = null;                                       // clear first so stopping audio does not start a countdown
    NTE.Sound.stopAll();
    NTE.AnswerTimer.cancel();
    if (CFG.EFFECT_SOUNDS) { try { if (outcome === 'correct') NTE.Synth.correct(); else NTE.Synth.wrong(); } catch (e) {} }
    try { if (navigator.vibrate) navigator.vibrate(outcome === 'correct' ? 40 : [60, 40, 60]); } catch (e) {}
    const s = Game.get();
    paintAllRows();
    $('#score-label').textContent = 'SCORE ' + Turns.currentPlayer(s).score;
    renderBoard();
    if (r.complete) {
      setTimeout(function () {
        const cur = Game.get();
        if (cur && cur.phase === 'result' && !$('#modal-result').classList.contains('open') && $('#modal-result').hidden) showResultModal();
      }, CFG.RESULT_DELAY_MS);
    }
  }

  // ----- scoreboard strip + progress -----
  function renderBoard() {
    const s = Game.get();
    if (!s) return;
    const cur = Turns.currentPlayer(s);
    const board = $('#board');
    board.textContent = '';
    s.players.forEach(function (p, i) {
      const chip = document.createElement('span');
      chip.className = 'chip-p' + (p.id === cur.id ? ' current' : '');
      const av = document.createElement('span'); av.className = 'chip-av'; av.textContent = (p.name.trim()[0] || '?').toUpperCase();
      av.style.setProperty('--h', String((i * 47 + 200) % 360));
      const nm = document.createElement('span'); nm.className = 'chip-nm'; nm.textContent = p.name;
      const pt = document.createElement('span'); pt.className = 'chip-pt'; pt.textContent = p.score;
      chip.append(av, nm, pt);
      board.appendChild(chip);
      if (p.id === cur.id) setTimeout(function () { try { chip.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {} }, 0);
    });
    const total = Turns.totalTurns(s) * CFG.SOUND_COUNT;
    const done = s.turnIndex * CFG.SOUND_COUNT + s.judged.filter(function (j) { return j !== null; }).length;
    $('#progress-fill').style.width = Math.min(100, Math.round((done / total) * 100)) + '%';
  }

  // ----- answer countdown (shown over the era art + on the sound row) -----
  let lastTickSecond = null;
  function paintAnswer(v) {
    const ov = $('#answer-overlay');
    if (!v) {
      ov.hidden = true; ov.classList.remove('low', 'ended');
      lastTickSecond = null;
      paintAllRows();
      return;
    }
    const s = Game.get();
    const name = s ? Turns.currentPlayer(s).name : '';
    const idx = seq ? seq.index : 0;
    const wasHidden = ov.hidden;
    ov.hidden = false;
    const ended = v.phase === 'ended';
    ov.classList.toggle('ended', ended);
    ov.classList.toggle('low', !ended && v.timed && v.seconds <= 3);
    $('#ao-title').textContent = ended ? "TIME'S UP!" : name + ', ANSWER NOW!';
    $('#ao-sub').textContent = ended ? 'Host: tap ✔ or ✖ on sound ' + (idx + 1) : 'Sound ' + (idx + 1) + ' · say it out loud';
    $('#ao-count').textContent = v.timed ? (ended ? '0' : String(v.seconds)) : '🎤';
    $('#ao-fill').style.width = (v.fraction * 100) + '%';
    const row = rowOf(idx);
    if (row) {
      row.classList.add('answering');
      $('.sound-state', row).textContent = ended ? "TIME'S UP · JUDGE IT" : 'ANSWER · ' + (v.timed ? v.seconds + 's' : 'NOW');
      // judging is allowed as soon as the clip has played, even while the countdown runs
    }
    if (wasHidden) { paintAnswer.alerted = false; lastTickSecond = null; }
    if (!ended && v.timed && v.seconds !== lastTickSecond) {
      lastTickSecond = v.seconds;
      if (CFG.ANSWER_TICK) { try { NTE.Synth.tick(v.seconds <= 3); } catch (e) {} }
    }
    if (ended && !paintAnswer.alerted) {
      paintAnswer.alerted = true;
      if (CFG.ANSWER_ALERT) {
        try { NTE.Synth.beep(660, 180, 0, 'square', 0.25); NTE.Synth.beep(440, 320, 220, 'square', 0.25); } catch (e) {}
        try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) {}
      }
    }
  }

  // ----- turn summary popup -----
  function showResultModal() {
    const s = Game.get();
    if (!s || !s.lastResult) return;
    const rec = s.lastResult;
    const player = s.players.find(function (p) { return p.id === rec.playerId; });
    const q = s.questions[rec.turnIndex];
    const card = $('#result-card');
    card.dataset.outcome = rec.correct > 0 ? 'correct' : 'incorrect';
    $('#result-badge').textContent = rec.correct + ' / ' + CFG.SOUND_COUNT + ' CORRECT';
    $('#result-points').textContent = rec.points > 0
      ? '+' + rec.points + (rec.points === 1 ? ' POINT' : ' POINTS') + ' FOR ' + player.name.toUpperCase()
      : 'NO POINTS FOR ' + player.name.toUpperCase();
    const list = $('#result-list');
    list.textContent = '';
    s.judged.forEach(function (j, i) {
      const li = document.createElement('li');
      li.className = j === 'correct' ? 'ok' : 'bad';
      const mark = document.createElement('span'); mark.className = 'rl-mark'; mark.textContent = j === 'correct' ? '✔' : '✖';
      const txt = document.createElement('span'); txt.textContent = 'Sound ' + (i + 1) + ': ' + q.items[i].answer;
      li.append(mark, txt);
      list.appendChild(li);
    });
    const nextP = Turns.nextPlayer(s);
    $('#result-next').textContent = nextP ? 'Next up: ' + nextP.name : 'That was the final turn!';
    $('#btn-next').textContent = nextP ? 'NEXT PLAYER →' : 'SEE RESULTS 🏆';
    $('#score-label').textContent = 'SCORE ' + player.score;
    renderBoard();
    openModal('modal-result');
  }

  function onNext() {
    const outcome = Game.next();
    if (!outcome) return;
    closeModal('modal-result');
    if (outcome === 'finished') { renderResults(); showScreen('results'); launchConfetti(); }
    else renderGame();
  }

  function onUndo() {
    if (Game.undo() === null) return;
    closeModal('modal-result');
    renderGame();
  }

  // ----- in-game menu -----
  function openGameMenu() {
    const s = Game.get();
    if (!s) return;
    const list = $('#menu-scores');
    list.textContent = '';
    s.players.forEach(function (p, i) {
      const li = document.createElement('li');
      if (p.id === Turns.currentPlayer(s).id) li.className = 'current';
      const name = document.createElement('span'); name.textContent = (i + 1) + '. ' + p.name;
      const score = document.createElement('strong'); score.textContent = p.score + ' pt' + (p.score === 1 ? '' : 's');
      li.append(name, score);
      list.appendChild(li);
    });
    openModal('modal-menu');
  }

  async function onRestart() {
    const yes = await confirmDialog({
      title: 'Restart game?',
      message: 'Scores reset to zero and a fresh question order is dealt. Same players and generation.',
      yes: 'YES, RESTART'
    });
    if (!yes) return;
    closeModal('modal-menu');
    Game.restartSame();
    renderGame();
  }

  async function onQuit() {
    const yes = await confirmDialog({
      title: 'Quit to main menu?',
      message: 'The current game and its scores will be lost.',
      yes: 'YES, QUIT'
    });
    if (!yes) return;
    closeModal('modal-menu');
    Game.clear();
    showMenu();
  }

  // =====================================================================
  //  RESULTS SCREEN
  // =====================================================================
  function joinNames(names) {
    if (names.length === 1) return names[0];
    return names.slice(0, -1).join(', ') + ' & ' + names[names.length - 1];
  }

  function renderResults() {
    const s = Game.get();
    if (!s) { showMenu(); return; }
    const gen = NTE.getGeneration(s.generationId);
    NTE.Themes.apply(gen);

    const board = NTE.Scoring.ranking(s.players);
    const winners = board.filter(function (e) { return e.rank === 1; }).map(function (e) { return e.player; });
    const top = winners[0].score;

    $('#results-kicker').textContent = winners.length > 1 ? "IT'S A TIE!" : 'WINNER!';
    $('#results-winner').textContent = joinNames(winners.map(function (w) { return w.name.toUpperCase(); }));
    $('#results-sub').textContent = (winners.length > 1 ? 'Tied with ' : 'With ') + top + (top === 1 ? ' point' : ' points') + ' · ' + gen.name;

    const list = $('#leaderboard');
    list.textContent = '';
    board.forEach(function (entry) {
      const p = entry.player;
      const li = document.createElement('li');
      li.className = 'lb-row' + (entry.rank === 1 ? ' first' : '');

      const head = document.createElement('div'); head.className = 'lb-head';
      const rank = document.createElement('span'); rank.className = 'lb-rank';
      rank.textContent = entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : '#' + entry.rank;
      rank.setAttribute('aria-label', 'Rank ' + entry.rank);
      const name = document.createElement('span'); name.className = 'lb-name'; name.textContent = p.name;
      const score = document.createElement('span'); score.className = 'lb-score'; score.textContent = p.score + (p.score === 1 ? ' pt' : ' pts');
      head.append(rank, name, score);

      const stats = document.createElement('div'); stats.className = 'lb-stats';
      [['Correct', p.correct], ['Incorrect', p.incorrect], ['Accuracy', entry.accuracy + '%']].forEach(function (pair) {
        const tile = document.createElement('div'); tile.className = 'lb-stat';
        const val = document.createElement('strong'); val.textContent = String(pair[1]);
        const lab = document.createElement('span'); lab.textContent = pair[0];
        tile.append(val, lab);
        stats.appendChild(tile);
      });
      li.append(head, stats);
      list.appendChild(li);
    });
  }

  function launchConfetti() {
    const box = $('#confetti');
    box.textContent = '';
    if (reducedMotion()) return;
    const colors = ['#ff3df2', '#19f3ff', '#ffee00', '#7cff6b', '#ff8a00', '#ffffff', '#8b5cf6'];
    for (let i = 0; i < 70; i++) {
      const bit = document.createElement('i');
      bit.style.left = (Math.random() * 100) + '%';
      bit.style.background = colors[i % colors.length];
      bit.style.animationDelay = (Math.random() * 2.5).toFixed(2) + 's';
      bit.style.animationDuration = (3 + Math.random() * 3).toFixed(2) + 's';
      bit.style.setProperty('--sway', (Math.random() * 80 - 40).toFixed(0) + 'px');
      bit.style.width = (6 + Math.random() * 6).toFixed(0) + 'px';
      bit.style.height = (8 + Math.random() * 8).toFixed(0) + 'px';
      box.appendChild(bit);
    }
  }

  function onPlayAgain() {
    Game.restartSame();
    renderGame();
    showScreen('game');
  }

  function onMainMenu() {
    Game.clear();
    showMenu();
  }

  // =====================================================================
  //  INIT
  // =====================================================================
  function init() {
    bindModalGlobals();
    bindSoundButtons();

    // menu
    $('#setup-form').addEventListener('submit', onStart);
    $('#btn-add-player').addEventListener('click', addPlayer);
    $('#btn-reset-all').addEventListener('click', resetAllData);
    function chooseCustom() {
      if (setup.roundsChoice === 'custom') return;
      setup.roundsChoice = 'custom';
      saveSetup();
      renderRounds();
    }
    $('#custom-rounds').addEventListener('focus', chooseCustom);
    $('#custom-rounds').addEventListener('input', function (e) {
      const clean = e.target.value.replace(/\D/g, '').slice(0, 2);
      if (clean !== e.target.value) e.target.value = clean;
      setup.customRounds = clean;
      chooseCustom();
      saveSetup();
      showError('#rounds-error', '');
      renderRoundsSummary();
    });

    // gameplay
    NTE.AnswerTimer.onChange(paintAnswer);
    $('#btn-menu').addEventListener('click', openGameMenu);
    $('#btn-next').addEventListener('click', onNext);
    $('#btn-undo').addEventListener('click', onUndo);
    $('#btn-menu-resume').addEventListener('click', function () { closeModal('modal-menu'); });
    $('#btn-menu-restart').addEventListener('click', onRestart);
    $('#btn-menu-quit').addEventListener('click', onQuit);
    $('#btn-menu-reset').addEventListener('click', resetAllData);

    // results
    $('#btn-play-again').addEventListener('click', onPlayAgain);
    $('#btn-main-menu').addEventListener('click', onMainMenu);
  }

  /** Pick the right screen on load: resume an active game, show saved results, or the menu. */
  function route() {
    const saved = Game.load();
    if (saved && saved.status === 'playing') { renderGame(); showScreen('game'); }
    else if (saved && saved.status === 'finished') { renderResults(); showScreen('results'); launchConfetti(); }
    else showMenu();
  }

  NTE.UI = { init: init, route: route };
})(typeof window !== 'undefined' ? window : globalThis);
