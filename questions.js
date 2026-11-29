/*
 * QUESTIONS, ANSWERS & HINTS  —  >>> EDIT THIS FILE TO ADD YOUR OWN CONTENT <<<
 *
 * One array per generation id (ids come from generations.js).
 * Each entry is one "round prompt" built from three sounds that share a common answer/theme:
 *
 *   { answer: 'Rotary phone',            // shown after the turn is scored (and to the host in the QUESTION popup)
 *     hint:   'Think of a dial tone.',   // shown by the QUESTION button
 *     sounds: [ 'silent-phone-1.mp3',   // OPTIONAL: your own three files for this question
 *               'silent-phone-2.mp3',
 *               'silent-phone-3.mp3' ] }
 *
 * If `sounds` is omitted (as in every placeholder below) the three default files from
 * config.js (sound-1/2/3) are used.
 *
 * Every player turn uses a different entry (shuffled). If a game needs more turns than you have
 * entries, the deck is reshuffled and reused, so add as many entries as you like.
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});

  NTE.QUESTIONS = {

    // ---------------- SILENT GENERATION (1928–1945) ----------------
    silent: [
      { answer: 'Silent Placeholder Answer 1',  hint: 'Silent placeholder hint 1 — edit in questions.js' },
      { answer: 'Silent Placeholder Answer 2',  hint: 'Silent placeholder hint 2 — edit in questions.js' },
      { answer: 'Silent Placeholder Answer 3',  hint: 'Silent placeholder hint 3 — edit in questions.js' },
      { answer: 'Silent Placeholder Answer 4',  hint: 'Silent placeholder hint 4 — edit in questions.js' },
      { answer: 'Silent Placeholder Answer 5',  hint: 'Silent placeholder hint 5 — edit in questions.js' },
      { answer: 'Silent Placeholder Answer 6',  hint: 'Silent placeholder hint 6 — edit in questions.js' },
      { answer: 'Silent Placeholder Answer 7',  hint: 'Silent placeholder hint 7 — edit in questions.js' },
      { answer: 'Silent Placeholder Answer 8',  hint: 'Silent placeholder hint 8 — edit in questions.js' },
      { answer: 'Silent Placeholder Answer 9',  hint: 'Silent placeholder hint 9 — edit in questions.js' },
      { answer: 'Silent Placeholder Answer 10', hint: 'Silent placeholder hint 10 — edit in questions.js' }
    ],

    // ---------------- BABY BOOMERS (1946–1964) ----------------
    boomers: [
      { answer: 'Boomer Placeholder Answer 1',  hint: 'Boomer placeholder hint 1 — edit in questions.js' },
      { answer: 'Boomer Placeholder Answer 2',  hint: 'Boomer placeholder hint 2 — edit in questions.js' },
      { answer: 'Boomer Placeholder Answer 3',  hint: 'Boomer placeholder hint 3 — edit in questions.js' },
      { answer: 'Boomer Placeholder Answer 4',  hint: 'Boomer placeholder hint 4 — edit in questions.js' },
      { answer: 'Boomer Placeholder Answer 5',  hint: 'Boomer placeholder hint 5 — edit in questions.js' },
      { answer: 'Boomer Placeholder Answer 6',  hint: 'Boomer placeholder hint 6 — edit in questions.js' },
      { answer: 'Boomer Placeholder Answer 7',  hint: 'Boomer placeholder hint 7 — edit in questions.js' },
      { answer: 'Boomer Placeholder Answer 8',  hint: 'Boomer placeholder hint 8 — edit in questions.js' },
      { answer: 'Boomer Placeholder Answer 9',  hint: 'Boomer placeholder hint 9 — edit in questions.js' },
      { answer: 'Boomer Placeholder Answer 10', hint: 'Boomer placeholder hint 10 — edit in questions.js' }
    ],

    // ---------------- GENERATION X (1965–1980) ----------------
    genx: [
      { answer: 'Gen X Placeholder Answer 1',  hint: 'Gen X placeholder hint 1 — edit in questions.js' },
      { answer: 'Gen X Placeholder Answer 2',  hint: 'Gen X placeholder hint 2 — edit in questions.js' },
      { answer: 'Gen X Placeholder Answer 3',  hint: 'Gen X placeholder hint 3 — edit in questions.js' },
      { answer: 'Gen X Placeholder Answer 4',  hint: 'Gen X placeholder hint 4 — edit in questions.js' },
      { answer: 'Gen X Placeholder Answer 5',  hint: 'Gen X placeholder hint 5 — edit in questions.js' },
      { answer: 'Gen X Placeholder Answer 6',  hint: 'Gen X placeholder hint 6 — edit in questions.js' },
      { answer: 'Gen X Placeholder Answer 7',  hint: 'Gen X placeholder hint 7 — edit in questions.js' },
      { answer: 'Gen X Placeholder Answer 8',  hint: 'Gen X placeholder hint 8 — edit in questions.js' },
      { answer: 'Gen X Placeholder Answer 9',  hint: 'Gen X placeholder hint 9 — edit in questions.js' },
      { answer: 'Gen X Placeholder Answer 10', hint: 'Gen X placeholder hint 10 — edit in questions.js' }
    ],

    // ---------------- MILLENNIALS (1981–1996) ----------------
    millennials: [
      { answer: 'Millennial Placeholder Answer 1',  hint: 'Millennial placeholder hint 1 — edit in questions.js' },
      { answer: 'Millennial Placeholder Answer 2',  hint: 'Millennial placeholder hint 2 — edit in questions.js' },
      { answer: 'Millennial Placeholder Answer 3',  hint: 'Millennial placeholder hint 3 — edit in questions.js' },
      { answer: 'Millennial Placeholder Answer 4',  hint: 'Millennial placeholder hint 4 — edit in questions.js' },
      { answer: 'Millennial Placeholder Answer 5',  hint: 'Millennial placeholder hint 5 — edit in questions.js' },
      { answer: 'Millennial Placeholder Answer 6',  hint: 'Millennial placeholder hint 6 — edit in questions.js' },
      { answer: 'Millennial Placeholder Answer 7',  hint: 'Millennial placeholder hint 7 — edit in questions.js' },
      { answer: 'Millennial Placeholder Answer 8',  hint: 'Millennial placeholder hint 8 — edit in questions.js' },
      { answer: 'Millennial Placeholder Answer 9',  hint: 'Millennial placeholder hint 9 — edit in questions.js' },
      { answer: 'Millennial Placeholder Answer 10', hint: 'Millennial placeholder hint 10 — edit in questions.js' }
    ],

    // ---------------- GENERATION Z (1997–2012) ----------------
    genz: [
      { answer: 'Gen Z Placeholder Answer 1',  hint: 'Gen Z placeholder hint 1 — edit in questions.js' },
      { answer: 'Gen Z Placeholder Answer 2',  hint: 'Gen Z placeholder hint 2 — edit in questions.js' },
      { answer: 'Gen Z Placeholder Answer 3',  hint: 'Gen Z placeholder hint 3 — edit in questions.js' },
      { answer: 'Gen Z Placeholder Answer 4',  hint: 'Gen Z placeholder hint 4 — edit in questions.js' },
      { answer: 'Gen Z Placeholder Answer 5',  hint: 'Gen Z placeholder hint 5 — edit in questions.js' },
      { answer: 'Gen Z Placeholder Answer 6',  hint: 'Gen Z placeholder hint 6 — edit in questions.js' },
      { answer: 'Gen Z Placeholder Answer 7',  hint: 'Gen Z placeholder hint 7 — edit in questions.js' },
      { answer: 'Gen Z Placeholder Answer 8',  hint: 'Gen Z placeholder hint 8 — edit in questions.js' },
      { answer: 'Gen Z Placeholder Answer 9',  hint: 'Gen Z placeholder hint 9 — edit in questions.js' },
      { answer: 'Gen Z Placeholder Answer 10', hint: 'Gen Z placeholder hint 10 — edit in questions.js' }
    ],

    // ---------------- GENERATION ALPHA (2013–2024) ----------------
    alpha: [
      { answer: 'Gen Alpha Placeholder Answer 1',  hint: 'Gen Alpha placeholder hint 1 — edit in questions.js' },
      { answer: 'Gen Alpha Placeholder Answer 2',  hint: 'Gen Alpha placeholder hint 2 — edit in questions.js' },
      { answer: 'Gen Alpha Placeholder Answer 3',  hint: 'Gen Alpha placeholder hint 3 — edit in questions.js' },
      { answer: 'Gen Alpha Placeholder Answer 4',  hint: 'Gen Alpha placeholder hint 4 — edit in questions.js' },
      { answer: 'Gen Alpha Placeholder Answer 5',  hint: 'Gen Alpha placeholder hint 5 — edit in questions.js' },
      { answer: 'Gen Alpha Placeholder Answer 6',  hint: 'Gen Alpha placeholder hint 6 — edit in questions.js' },
      { answer: 'Gen Alpha Placeholder Answer 7',  hint: 'Gen Alpha placeholder hint 7 — edit in questions.js' },
      { answer: 'Gen Alpha Placeholder Answer 8',  hint: 'Gen Alpha placeholder hint 8 — edit in questions.js' },
      { answer: 'Gen Alpha Placeholder Answer 9',  hint: 'Gen Alpha placeholder hint 9 — edit in questions.js' },
      { answer: 'Gen Alpha Placeholder Answer 10', hint: 'Gen Alpha placeholder hint 10 — edit in questions.js' }
    ],

    // ---------------- GENERATION BETA (2025 onward) ----------------
    beta: [
      { answer: 'Gen Beta Placeholder Answer 1',  hint: 'Gen Beta placeholder hint 1 — edit in questions.js' },
      { answer: 'Gen Beta Placeholder Answer 2',  hint: 'Gen Beta placeholder hint 2 — edit in questions.js' },
      { answer: 'Gen Beta Placeholder Answer 3',  hint: 'Gen Beta placeholder hint 3 — edit in questions.js' },
      { answer: 'Gen Beta Placeholder Answer 4',  hint: 'Gen Beta placeholder hint 4 — edit in questions.js' },
      { answer: 'Gen Beta Placeholder Answer 5',  hint: 'Gen Beta placeholder hint 5 — edit in questions.js' },
      { answer: 'Gen Beta Placeholder Answer 6',  hint: 'Gen Beta placeholder hint 6 — edit in questions.js' },
      { answer: 'Gen Beta Placeholder Answer 7',  hint: 'Gen Beta placeholder hint 7 — edit in questions.js' },
      { answer: 'Gen Beta Placeholder Answer 8',  hint: 'Gen Beta placeholder hint 8 — edit in questions.js' },
      { answer: 'Gen Beta Placeholder Answer 9',  hint: 'Gen Beta placeholder hint 9 — edit in questions.js' },
      { answer: 'Gen Beta Placeholder Answer 10', hint: 'Gen Beta placeholder hint 10 — edit in questions.js' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
