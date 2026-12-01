/*
 * MY GENERATION — central configuration.
 * Everything you are likely to tweak (scoring rules, sound length, limits) lives here.
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});

  NTE.CONFIG = {
    APP_NAME: 'MY GENERATION',

    // ---------- SOUNDS ----------
    SOUND_COUNT: 3,                 // The layout is fixed at exactly three sound buttons.
    SOUND_DURATION_MS: 5000,        // Every sound is played for (at most) this long.
    EXCLUSIVE_PLAYBACK: true,       // true: starting one sound stops the others. false: they may overlap.
    USE_SYNTH_FALLBACK: true,       // If an audio file is missing/blocked, play a Web Audio tone instead.

    // ---------- CATEGORIES (what each turn shows) ----------
    CATEGORIES: [
      { id: 'sounds', label: 'Sounds', icon: '🔊', unit: 'SOUND', heading: 'LISTEN TO THE SOUNDS', idle: 'TAP TO PLAY' },
      { id: 'quotes', label: 'Quotes', icon: '💬', unit: 'QUOTE', heading: 'READ THE QUOTES', idle: 'TAP TO SHOW' },
      { id: 'images', label: 'Images', icon: '🖼️', unit: 'IMAGE', heading: 'LOOK AT THE IMAGES', idle: 'TAP TO SHOW' }
    ],
    DEFAULT_CATEGORY: 'sounds',

    // ---------- ANSWER TIME (host-judged) ----------
    // The host taps ANSWER: sounds stop and the player speaks their guess out loud. The host then taps
    // CORRECT ANSWER or WRONG — the game never scores anything by itself.
    ANSWER_SECONDS: 10,             // seconds the player gets to answer after each sound (0 = no countdown)
    ANSWER_TICK: true,              // tick every second of the answer countdown (faster in the last 3 seconds)
    EFFECT_SOUNDS: true,            // jingle when the host taps correct / incorrect
    RESULT_DELAY_MS: 1100,          // pause before the turn summary pops up after the 3rd sound is judged
    ANSWER_ALERT: true,             // beep + vibrate when the time is up

    // >>> REPLACE PLACEHOLDER SOUNDS HERE (or drop your own files over these names) <<<
    // Default files used by every question that doesn't define its own `sounds` array.
    // Keep the names sound-1 / sound-2 / sound-3. Any browser-playable format works (.wav .mp3 .m4a .ogg).
    DEFAULT_SOUND_FILES: [
      'sound-1.wav',
      'sound-2.wav',
      'sound-3.wav'
    ],

    // ---------- SCORING RULES (edit freely) ----------
    POINTS_CORRECT: 1,              // points for a correct answer
    POINTS_INCORRECT: 0,            // points for an incorrect answer / pass
    HINT_PENALTY: 0,                // points removed from a CORRECT answer if a hint was used that turn (0 = none)

    // ---------- PLAYERS & ROUNDS ----------
    MIN_PLAYERS: 2,
    MAX_PLAYERS: 8,
    MAX_NAME_LENGTH: 16,
    ROUND_PRESETS: [5, 10, 15, 20],
    DEFAULT_ROUNDS: 10,
    MIN_ROUNDS: 1,
    MAX_ROUNDS: 50,

    // ---------- HINT / QUESTION MODAL ----------
    // Lets the host peek at the answer (hidden until tapped) so they can judge a spoken guess.
    ALLOW_HOST_ANSWER_PEEK: true,

    // ---------- LOCAL STORAGE ----------
    STORAGE_KEYS: {
      game: 'nameThatEra.game.v1',
      setup: 'nameThatEra.setup.v1'
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
