/*
 * Input validation for player names and round counts (used by the menu and by Game.create).
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});
  const CFG = NTE.CONFIG;

  function cleanName(value) {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  }

  /** Validate a list of raw names. Returns { ok, clean[], errors[] (per index), countError }. */
  function playerNames(names) {
    const clean = names.map(cleanName);
    const errors = clean.map(function () { return null; });
    const seen = {};

    clean.forEach(function (name, i) {
      if (!name) { errors[i] = 'Enter a name'; return; }
      if (name.length > CFG.MAX_NAME_LENGTH) { errors[i] = 'Max ' + CFG.MAX_NAME_LENGTH + ' characters'; return; }
      if (/[<>\u0000-\u001f]/.test(name)) { errors[i] = 'Remove special characters'; return; }
      const key = name.toLocaleLowerCase();
      if (Object.prototype.hasOwnProperty.call(seen, key)) { errors[i] = 'Names must be different'; return; }
      seen[key] = i;
    });

    let countError = null;
    if (names.length < CFG.MIN_PLAYERS) countError = 'Add at least ' + CFG.MIN_PLAYERS + ' players';
    else if (names.length > CFG.MAX_PLAYERS) countError = 'Up to ' + CFG.MAX_PLAYERS + ' players';

    const ok = !countError && errors.every(function (e) { return !e; });
    return { ok: ok, clean: clean, errors: errors, countError: countError };
  }

  /** Validate a round count (number or string). Returns { ok, value, error }. */
  function rounds(value) {
    const text = String(value == null ? '' : value).trim();
    if (!/^\d+$/.test(text)) return { ok: false, value: null, error: 'Enter a whole number of rounds' };
    const n = parseInt(text, 10);
    if (n < CFG.MIN_ROUNDS || n > CFG.MAX_ROUNDS) {
      return { ok: false, value: null, error: 'Rounds must be ' + CFG.MIN_ROUNDS + '–' + CFG.MAX_ROUNDS };
    }
    return { ok: true, value: n, error: null };
  }

  NTE.Validate = { cleanName: cleanName, playerNames: playerNames, rounds: rounds };
})(typeof window !== 'undefined' ? window : globalThis);
