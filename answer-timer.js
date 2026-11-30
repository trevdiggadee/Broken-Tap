/*
 * ANSWER TIMER — the "say it out loud" window.
 *
 * The host taps ANSWER: all sounds stop and a countdown starts so the player can speak without any
 * audio playing. When the countdown ends nothing is scored automatically — the host still decides by
 * tapping CORRECT ANSWER or WRONG. Length is CONFIG.ANSWER_SECONDS (0 = no countdown, just "speak now").
 *
 * The timer pauses while a popup is open or the page is hidden, so a hint never eats into the player's time.
 *
 * Subscribers get a view object while the timer is active, or null when it is idle/cancelled:
 *   { phase: 'running' | 'ended', timed, total, remaining, seconds, fraction }
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});
  const CFG = NTE.CONFIG;
  const TICK_MS = 100;

  let state = null;
  let listener = function () {};

  function view() {
    if (!state) return null;
    const timed = state.total > 0;
    return {
      phase: state.ended ? 'ended' : 'running',
      timed: timed,
      total: state.total,
      remaining: state.remaining,
      seconds: Math.ceil(state.remaining / 1000),
      fraction: timed ? state.remaining / state.total : 1
    };
  }

  function emit() { try { listener(view()); } catch (e) { /* UI errors must not break the timer */ } }

  function stopInterval() {
    if (state && state.timer) { clearInterval(state.timer); state.timer = null; }
  }

  function tick() {
    if (!state || state.ended) return;
    const now = Date.now();
    const elapsed = now - state.last;
    state.last = now;
    if (state.isPaused() || document.hidden) return;     // paused: time does not run down
    state.remaining = Math.max(0, state.remaining - elapsed);
    if (state.remaining <= 0) {
      state.ended = true;
      stopInterval();
    }
    emit();
  }

  /** Begin (or restart) the answer window. opts.isPaused() lets the UI pause it while popups are open. */
  function start(opts) {
    cancel(true);
    const seconds = Math.max(0, Number(CFG.ANSWER_SECONDS) || 0);
    state = {
      total: seconds * 1000,
      remaining: seconds * 1000,
      last: Date.now(),
      ended: false,
      timer: null,
      isPaused: (opts && opts.isPaused) || function () { return false; }
    };
    if (state.total > 0) state.timer = setInterval(tick, TICK_MS);
    emit();
  }

  /** Stop the window without any alert (turn submitted, sound replayed, host cancelled...). */
  function cancel(silent) {
    if (!state) return;
    stopInterval();
    state = null;
    if (!silent) emit();
  }

  NTE.AnswerTimer = {
    start: start,
    cancel: function () { cancel(false); },
    isActive: function () { return !!state; },
    view: view,
    onChange: function (fn) { listener = fn || function () {}; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
