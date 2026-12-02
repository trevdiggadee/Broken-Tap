/*
 * SOUND PLAYBACK — three independent slots, one per sound button.
 *
 * Each slot owns its own <audio> element. Tapping a sound plays it for SOUND_DURATION_MS (5 s);
 * tapping it again while playing stops it cleanly and restarts it from the beginning.
 * If a file can't be loaded/played, the matching Web Audio voice from synth.js plays instead.
 *
 * Audio files come from the current question (see questions.js) or, by default,
 * CONFIG.DEFAULT_SOUND_FILES (sound-1/2/3.wav).
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});
  const CFG = NTE.CONFIG;

  const slots = [];
  let listener = function () {};

  for (let i = 0; i < CFG.SOUND_COUNT; i++) {
    slots.push({ index: i, src: null, start: 0, audio: null, fileFailed: false, token: 0, playing: false, timer: null, safety: null, synth: null });
  }

  function emit(slot, playing) { try { listener(slot.index, playing); } catch (e) { /* UI errors must not break audio */ } }

  function clearTimers(slot) {
    if (slot.timer) { clearTimeout(slot.timer); slot.timer = null; }
    if (slot.safety) { clearTimeout(slot.safety); slot.safety = null; }
  }

  /** Silence a slot's audio (file + synth) and cancel its timers. Does not touch playing state. */
  function halt(slot) {
    clearTimers(slot);
    if (slot.audio) {
      try { slot.audio.pause(); slot.audio.currentTime = 0; } catch (e) { /* ignore */ }
    }
    if (slot.synth) { slot.synth.stop(); slot.synth = null; }
  }

  function finish(slot, token) {
    if (slot.token !== token || !slot.playing) return;
    halt(slot);
    slot.playing = false;
    emit(slot, false);
  }

  /** Cut playback at exactly SOUND_DURATION_MS after the sound actually starts. */
  function armTimer(slot, token) {
    if (slot.token !== token || !slot.playing) return;
    if (slot.timer) clearTimeout(slot.timer);
    slot.timer = setTimeout(function () { finish(slot, token); }, CFG.SOUND_DURATION_MS);
  }

  function startSynth(slot, token) {
    if (slot.token !== token || !slot.playing || slot.synth) return;
    if (!CFG.USE_SYNTH_FALLBACK) { finish(slot, token); return; }
    try {
      if (slot.audio) { slot.audio.pause(); }
      slot.synth = NTE.Synth.play(slot.index, CFG.SOUND_DURATION_MS / 1000);
    } catch (e) { slot.synth = null; }
    if (!slot.synth) { finish(slot, token); return; }
    armTimer(slot, token);
  }

  function attachAudio(slot, src, start) {
    slot.start = Math.max(0, Number(start) || 0);
    if (slot.audio && slot.src === src) return;
    if (slot.audio) {
      const old = slot.audio;
      slot.audio = null;
      try { old.pause(); old.removeAttribute('src'); old.load(); } catch (e) { /* ignore */ }
    }
    slot.src = src;
    slot.fileFailed = false;
    if (typeof Audio === 'undefined') return;
    const a = new Audio();
    a.preload = 'auto';
    a.setAttribute('playsinline', '');
    a.addEventListener('ended', function () { if (slot.audio === a) finish(slot, slot.token); });
    a.addEventListener('playing', function () { if (slot.audio === a) armTimer(slot, slot.token); });
    a.addEventListener('error', function () {
      if (slot.audio !== a) return;
      slot.fileFailed = true;
      if (slot.playing && !slot.synth) startSynth(slot, slot.token);
    });
    a.addEventListener('loadedmetadata', function () { if (slot.audio === a && !slot.playing && slot.start) { try { a.currentTime = slot.start; } catch (e) { /* ignore */ } } });
    a.src = src;
    slot.audio = a;
  }

  // ---------- public API ----------

  /** Point the three slots at new audio sources (array of 3 URLs). Stops anything playing. */
  function setSources(sources, starts) {
    slots.forEach(function (slot) {
      stop(slot.index);
      attachAudio(slot, (sources && sources[slot.index]) || CFG.DEFAULT_SOUND_FILES[slot.index], starts && starts[slot.index]);
    });
  }

  function stop(index) {
    const slot = slots[index];
    if (!slot) return;
    slot.token += 1;            // invalidate any pending callbacks
    halt(slot);
    if (slot.playing) { slot.playing = false; emit(slot, false); }
  }

  function stopAll() { slots.forEach(function (s) { stop(s.index); }); }

  /** Play (or cleanly restart) one sound. Must be called from a user tap. */
  function play(index) {
    const slot = slots[index];
    if (!slot) return;
    if (CFG.EXCLUSIVE_PLAYBACK) slots.forEach(function (s) { if (s !== slot) stop(s.index); });
    stop(index);                // finish any previous playback of THIS sound before replaying
    const token = ++slot.token;
    slot.playing = true;
    emit(slot, true);
    slot.safety = setTimeout(function () { finish(slot, token); }, CFG.SOUND_DURATION_MS + 3000);

    if (slot.audio && !slot.fileFailed && !slot.audio.error) {
      try { slot.audio.currentTime = slot.start || 0; } catch (e) { /* not seekable yet */ }
      const p = slot.audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () { startSynth(slot, token); });
      }
    } else {
      startSynth(slot, token);
    }
  }

  function isPlaying(index) { return !!(slots[index] && slots[index].playing); }
  function onChange(fn) { listener = fn || function () {}; }

  NTE.Sound = { setSources: setSources, play: play, stop: stop, stopAll: stopAll, isPlaying: isPlaying, onChange: onChange };
})(typeof window !== 'undefined' ? window : globalThis);
