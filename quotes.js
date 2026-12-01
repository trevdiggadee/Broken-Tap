/*
 * QUOTES & ANSWERS  —  >>> EDIT THIS FILE TO ADD YOUR OWN QUOTES <<<
 *
 * One array per generation id. Each entry is ONE quote and who/what it is from:
 *
 *   { quote: 'I\'ll be back.', answer: 'The Terminator (1984)' }
 *
 * - quote  — the text shown to the player when the host taps a QUOTE button.
 * - answer — shown to the host only, on the row and in the turn summary.
 *
 * Every turn shows THREE quotes, drawn at random from the era's list (never repeating inside a turn).
 * Add as many as you like; the list is reshuffled and reused if a game needs more.
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});
  NTE.QUOTES = {
    silent: [
      { quote: 'Placeholder quote 1 for Silent — replace it in quotes.js', answer: 'Silent Quote 1 Answer' },
      { quote: 'Placeholder quote 2 for Silent — replace it in quotes.js', answer: 'Silent Quote 2 Answer' },
      { quote: 'Placeholder quote 3 for Silent — replace it in quotes.js', answer: 'Silent Quote 3 Answer' },
      { quote: 'Placeholder quote 4 for Silent — replace it in quotes.js', answer: 'Silent Quote 4 Answer' },
      { quote: 'Placeholder quote 5 for Silent — replace it in quotes.js', answer: 'Silent Quote 5 Answer' },
      { quote: 'Placeholder quote 6 for Silent — replace it in quotes.js', answer: 'Silent Quote 6 Answer' },
      { quote: 'Placeholder quote 7 for Silent — replace it in quotes.js', answer: 'Silent Quote 7 Answer' },
      { quote: 'Placeholder quote 8 for Silent — replace it in quotes.js', answer: 'Silent Quote 8 Answer' },
      { quote: 'Placeholder quote 9 for Silent — replace it in quotes.js', answer: 'Silent Quote 9 Answer' },
      { quote: 'Placeholder quote 10 for Silent — replace it in quotes.js', answer: 'Silent Quote 10 Answer' },
    ],
    boomers: [
      { quote: 'Placeholder quote 1 for Boomers — replace it in quotes.js', answer: 'Boomers Quote 1 Answer' },
      { quote: 'Placeholder quote 2 for Boomers — replace it in quotes.js', answer: 'Boomers Quote 2 Answer' },
      { quote: 'Placeholder quote 3 for Boomers — replace it in quotes.js', answer: 'Boomers Quote 3 Answer' },
      { quote: 'Placeholder quote 4 for Boomers — replace it in quotes.js', answer: 'Boomers Quote 4 Answer' },
      { quote: 'Placeholder quote 5 for Boomers — replace it in quotes.js', answer: 'Boomers Quote 5 Answer' },
      { quote: 'Placeholder quote 6 for Boomers — replace it in quotes.js', answer: 'Boomers Quote 6 Answer' },
      { quote: 'Placeholder quote 7 for Boomers — replace it in quotes.js', answer: 'Boomers Quote 7 Answer' },
      { quote: 'Placeholder quote 8 for Boomers — replace it in quotes.js', answer: 'Boomers Quote 8 Answer' },
      { quote: 'Placeholder quote 9 for Boomers — replace it in quotes.js', answer: 'Boomers Quote 9 Answer' },
      { quote: 'Placeholder quote 10 for Boomers — replace it in quotes.js', answer: 'Boomers Quote 10 Answer' },
    ],
    genx: [
      { quote: 'Placeholder quote 1 for Gen X — replace it in quotes.js', answer: 'Gen X Quote 1 Answer' },
      { quote: 'Placeholder quote 2 for Gen X — replace it in quotes.js', answer: 'Gen X Quote 2 Answer' },
      { quote: 'Placeholder quote 3 for Gen X — replace it in quotes.js', answer: 'Gen X Quote 3 Answer' },
      { quote: 'Placeholder quote 4 for Gen X — replace it in quotes.js', answer: 'Gen X Quote 4 Answer' },
      { quote: 'Placeholder quote 5 for Gen X — replace it in quotes.js', answer: 'Gen X Quote 5 Answer' },
      { quote: 'Placeholder quote 6 for Gen X — replace it in quotes.js', answer: 'Gen X Quote 6 Answer' },
      { quote: 'Placeholder quote 7 for Gen X — replace it in quotes.js', answer: 'Gen X Quote 7 Answer' },
      { quote: 'Placeholder quote 8 for Gen X — replace it in quotes.js', answer: 'Gen X Quote 8 Answer' },
      { quote: 'Placeholder quote 9 for Gen X — replace it in quotes.js', answer: 'Gen X Quote 9 Answer' },
      { quote: 'Placeholder quote 10 for Gen X — replace it in quotes.js', answer: 'Gen X Quote 10 Answer' },
    ],
    millennials: [
      { quote: 'Placeholder quote 1 for Millennials — replace it in quotes.js', answer: 'Millennials Quote 1 Answer' },
      { quote: 'Placeholder quote 2 for Millennials — replace it in quotes.js', answer: 'Millennials Quote 2 Answer' },
      { quote: 'Placeholder quote 3 for Millennials — replace it in quotes.js', answer: 'Millennials Quote 3 Answer' },
      { quote: 'Placeholder quote 4 for Millennials — replace it in quotes.js', answer: 'Millennials Quote 4 Answer' },
      { quote: 'Placeholder quote 5 for Millennials — replace it in quotes.js', answer: 'Millennials Quote 5 Answer' },
      { quote: 'Placeholder quote 6 for Millennials — replace it in quotes.js', answer: 'Millennials Quote 6 Answer' },
      { quote: 'Placeholder quote 7 for Millennials — replace it in quotes.js', answer: 'Millennials Quote 7 Answer' },
      { quote: 'Placeholder quote 8 for Millennials — replace it in quotes.js', answer: 'Millennials Quote 8 Answer' },
      { quote: 'Placeholder quote 9 for Millennials — replace it in quotes.js', answer: 'Millennials Quote 9 Answer' },
      { quote: 'Placeholder quote 10 for Millennials — replace it in quotes.js', answer: 'Millennials Quote 10 Answer' },
    ],
    genz: [
      { quote: 'Placeholder quote 1 for Gen Z — replace it in quotes.js', answer: 'Gen Z Quote 1 Answer' },
      { quote: 'Placeholder quote 2 for Gen Z — replace it in quotes.js', answer: 'Gen Z Quote 2 Answer' },
      { quote: 'Placeholder quote 3 for Gen Z — replace it in quotes.js', answer: 'Gen Z Quote 3 Answer' },
      { quote: 'Placeholder quote 4 for Gen Z — replace it in quotes.js', answer: 'Gen Z Quote 4 Answer' },
      { quote: 'Placeholder quote 5 for Gen Z — replace it in quotes.js', answer: 'Gen Z Quote 5 Answer' },
      { quote: 'Placeholder quote 6 for Gen Z — replace it in quotes.js', answer: 'Gen Z Quote 6 Answer' },
      { quote: 'Placeholder quote 7 for Gen Z — replace it in quotes.js', answer: 'Gen Z Quote 7 Answer' },
      { quote: 'Placeholder quote 8 for Gen Z — replace it in quotes.js', answer: 'Gen Z Quote 8 Answer' },
      { quote: 'Placeholder quote 9 for Gen Z — replace it in quotes.js', answer: 'Gen Z Quote 9 Answer' },
      { quote: 'Placeholder quote 10 for Gen Z — replace it in quotes.js', answer: 'Gen Z Quote 10 Answer' },
    ],
    alpha: [
      { quote: 'Placeholder quote 1 for Gen Alpha — replace it in quotes.js', answer: 'Gen Alpha Quote 1 Answer' },
      { quote: 'Placeholder quote 2 for Gen Alpha — replace it in quotes.js', answer: 'Gen Alpha Quote 2 Answer' },
      { quote: 'Placeholder quote 3 for Gen Alpha — replace it in quotes.js', answer: 'Gen Alpha Quote 3 Answer' },
      { quote: 'Placeholder quote 4 for Gen Alpha — replace it in quotes.js', answer: 'Gen Alpha Quote 4 Answer' },
      { quote: 'Placeholder quote 5 for Gen Alpha — replace it in quotes.js', answer: 'Gen Alpha Quote 5 Answer' },
      { quote: 'Placeholder quote 6 for Gen Alpha — replace it in quotes.js', answer: 'Gen Alpha Quote 6 Answer' },
      { quote: 'Placeholder quote 7 for Gen Alpha — replace it in quotes.js', answer: 'Gen Alpha Quote 7 Answer' },
      { quote: 'Placeholder quote 8 for Gen Alpha — replace it in quotes.js', answer: 'Gen Alpha Quote 8 Answer' },
      { quote: 'Placeholder quote 9 for Gen Alpha — replace it in quotes.js', answer: 'Gen Alpha Quote 9 Answer' },
      { quote: 'Placeholder quote 10 for Gen Alpha — replace it in quotes.js', answer: 'Gen Alpha Quote 10 Answer' },
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);
