/*
 * WEB AUDIO FALLBACK SYNTH
 *
 * The game normally plays the files sound-1/2/3.wav (next to index.html). If a file is missing or
 * can't be loaded, sound.js falls back to these three synthesized voices so the game always
 * makes noise. Each voice is its own clearly separated function.
 *
 * You do NOT need to edit this file to use your own sounds — just replace the audio files
 * (see README.md) or set `sounds` on a question in questions.js.
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});

  let ctx = null;

  /** Lazily create the AudioContext (must happen inside a tap/click on iOS). */
  function getContext() {
    if (!ctx) {
      const Ctor = g.AudioContext || g.webkitAudioContext;
      if (!Ctor) return null;
      try { ctx = new Ctor(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended' && ctx.resume) { try { ctx.resume(); } catch (e) { /* ignore */ } }
    return ctx;
  }

  // ----- VOICE 1  (fallback for sound-1): rising chime arpeggio -----
  function voice1(c, out, t0, dur) {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25];
    const step = 0.5, nodes = [];
    for (let t = 0, n = 0; t < dur - 0.01; t += step, n++) {
      const o = c.createOscillator(), gn = c.createGain();
      const start = t0 + t, end = Math.min(start + step * 1.6, t0 + dur);
      o.type = 'sine';
      o.frequency.value = notes[n % notes.length];
      gn.gain.setValueAtTime(0, start);
      gn.gain.linearRampToValueAtTime(0.5, start + 0.02);
      gn.gain.exponentialRampToValueAtTime(0.001, end);
      o.connect(gn); gn.connect(out);
      o.start(start); o.stop(end + 0.02);
      nodes.push(o);
    }
    return nodes;
  }

  // ----- VOICE 2  (fallback for sound-2): rhythmic noise pulses -----
  function voice2(c, out, t0, dur) {
    const len = Math.ceil(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), filter = c.createBiquadFilter(), gn = c.createGain();
    src.buffer = buf;
    filter.type = 'bandpass'; filter.frequency.value = 1800; filter.Q.value = 1.2;
    gn.gain.setValueAtTime(0.0001, t0);
    for (let t = 0; t < dur - 0.01; t += 0.25) {
      gn.gain.setValueAtTime(0.9, t0 + t);
      gn.gain.exponentialRampToValueAtTime(0.01, t0 + t + 0.2);
    }
    src.connect(filter); filter.connect(gn); gn.connect(out);
    src.start(t0); src.stop(t0 + dur);
    return [src];
  }

  // ----- VOICE 3  (fallback for sound-3): wobbly square-wave bleeps -----
  function voice3(c, out, t0, dur) {
    const melody = [330, 392, 440, 392, 523, 440, 392, 330];
    const o = c.createOscillator(), gn = c.createGain(), lfo = c.createOscillator(), lfoGain = c.createGain();
    o.type = 'square';
    for (let t = 0, n = 0; t < dur; t += 0.25, n++) {
      o.frequency.setValueAtTime(melody[n % melody.length], t0 + t);
      gn.gain.setValueAtTime(0.0001, t0 + t);
      gn.gain.linearRampToValueAtTime(0.18, t0 + t + 0.02);
      gn.gain.linearRampToValueAtTime(0.07, t0 + t + 0.24);
    }
    lfo.frequency.value = 6; lfoGain.gain.value = 5;
    lfo.connect(lfoGain); lfoGain.connect(o.frequency);
    o.connect(gn); gn.connect(out);
    o.start(t0); o.stop(t0 + dur);
    lfo.start(t0); lfo.stop(t0 + dur);
    return [o, lfo];
  }

  const voices = [voice1, voice2, voice3];

  /** Play voice `index` for `seconds`. Returns { stop() } or null if audio isn't available. */
  function play(index, seconds) {
    const c = getContext();
    if (!c) return null;
    const master = c.createGain();
    const t0 = c.currentTime + 0.02;
    master.gain.setValueAtTime(1, t0);
    master.gain.setValueAtTime(1, t0 + seconds - 0.03);
    master.gain.linearRampToValueAtTime(0, t0 + seconds);
    master.connect(c.destination);
    const nodes = (voices[index % voices.length])(c, master, t0, seconds);
    let stopped = false;
    return {
      stop: function () {
        if (stopped) return;
        stopped = true;
        try { master.gain.cancelScheduledValues(0); master.gain.setValueAtTime(0, c.currentTime); } catch (e) { /* ignore */ }
        nodes.forEach(function (n) { try { n.stop(); } catch (e) { /* already stopped */ } });
        setTimeout(function () { try { master.disconnect(); } catch (e) { /* ignore */ } }, 50);
      }
    };
  }

  /** Short UI beep. Safe to call when audio is unavailable. type: sine|square|triangle|sawtooth. */
  function beep(freq, ms, delayMs, type, vol) {
    const c = getContext();
    if (!c) return;
    const t0 = c.currentTime + (delayMs || 0) / 1000;
    const o = c.createOscillator(), gn = c.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.linearRampToValueAtTime(vol || 0.35, t0 + 0.02);
    gn.gain.exponentialRampToValueAtTime(0.001, t0 + ms / 1000);
    o.connect(gn); gn.connect(c.destination);
    o.start(t0); o.stop(t0 + ms / 1000 + 0.05);
  }

  /** Happy rising jingle for a correct answer. */
  function correct() {
    beep(523, 130, 0, 'triangle', 0.4); beep(659, 130, 110, 'triangle', 0.4); beep(784, 130, 220, 'triangle', 0.4);
    beep(1047, 380, 330, 'triangle', 0.45);
  }
  /** Low falling "wah-wah" buzz for an incorrect answer. */
  function wrong() {
    beep(220, 260, 0, 'sawtooth', 0.28); beep(165, 420, 230, 'sawtooth', 0.28);
  }
  /** One tick of the answer countdown. */
  function tick(urgent) { beep(urgent ? 1320 : 880, urgent ? 90 : 60, 0, 'square', urgent ? 0.18 : 0.12); }

  NTE.Synth = { getContext: getContext, play: play, voices: voices, beep: beep, correct: correct, wrong: wrong, tick: tick };
})(typeof window !== 'undefined' ? window : globalThis);
