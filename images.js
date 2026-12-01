/*
 * IMAGES & ANSWERS  —  >>> EDIT THIS FILE TO ADD YOUR OWN IMAGES <<<
 *
 * One array per generation id. Each entry is ONE picture and what it shows:
 *
 *   { image: 'gen-x-walkman.jpg', answer: 'Sony Walkman' }
 *
 * - image  — file name of a picture saved in this same folder (jpg, png, webp, gif or svg).
 *            Leave it out (as in the placeholders) and a colourful placeholder picture is drawn instead.
 * - answer — shown to the host only, on the row and in the turn summary.
 *
 * Every turn shows THREE images, drawn at random from the era's list (never repeating inside a turn).
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});
  NTE.IMAGES = {
    silent: [
      { answer: 'Silent Image 1 Answer' },
      { answer: 'Silent Image 2 Answer' },
      { answer: 'Silent Image 3 Answer' },
      { answer: 'Silent Image 4 Answer' },
      { answer: 'Silent Image 5 Answer' },
      { answer: 'Silent Image 6 Answer' },
      { answer: 'Silent Image 7 Answer' },
      { answer: 'Silent Image 8 Answer' },
      { answer: 'Silent Image 9 Answer' },
      { answer: 'Silent Image 10 Answer' },
    ],
    boomers: [
      { answer: 'Boomers Image 1 Answer' },
      { answer: 'Boomers Image 2 Answer' },
      { answer: 'Boomers Image 3 Answer' },
      { answer: 'Boomers Image 4 Answer' },
      { answer: 'Boomers Image 5 Answer' },
      { answer: 'Boomers Image 6 Answer' },
      { answer: 'Boomers Image 7 Answer' },
      { answer: 'Boomers Image 8 Answer' },
      { answer: 'Boomers Image 9 Answer' },
      { answer: 'Boomers Image 10 Answer' },
    ],
    genx: [
      { answer: 'Gen X Image 1 Answer' },
      { answer: 'Gen X Image 2 Answer' },
      { answer: 'Gen X Image 3 Answer' },
      { answer: 'Gen X Image 4 Answer' },
      { answer: 'Gen X Image 5 Answer' },
      { answer: 'Gen X Image 6 Answer' },
      { answer: 'Gen X Image 7 Answer' },
      { answer: 'Gen X Image 8 Answer' },
      { answer: 'Gen X Image 9 Answer' },
      { answer: 'Gen X Image 10 Answer' },
    ],
    millennials: [
      { answer: 'Millennials Image 1 Answer' },
      { answer: 'Millennials Image 2 Answer' },
      { answer: 'Millennials Image 3 Answer' },
      { answer: 'Millennials Image 4 Answer' },
      { answer: 'Millennials Image 5 Answer' },
      { answer: 'Millennials Image 6 Answer' },
      { answer: 'Millennials Image 7 Answer' },
      { answer: 'Millennials Image 8 Answer' },
      { answer: 'Millennials Image 9 Answer' },
      { answer: 'Millennials Image 10 Answer' },
    ],
    genz: [
      { answer: 'Gen Z Image 1 Answer' },
      { answer: 'Gen Z Image 2 Answer' },
      { answer: 'Gen Z Image 3 Answer' },
      { answer: 'Gen Z Image 4 Answer' },
      { answer: 'Gen Z Image 5 Answer' },
      { answer: 'Gen Z Image 6 Answer' },
      { answer: 'Gen Z Image 7 Answer' },
      { answer: 'Gen Z Image 8 Answer' },
      { answer: 'Gen Z Image 9 Answer' },
      { answer: 'Gen Z Image 10 Answer' },
    ],
    alpha: [
      { answer: 'Gen Alpha Image 1 Answer' },
      { answer: 'Gen Alpha Image 2 Answer' },
      { answer: 'Gen Alpha Image 3 Answer' },
      { answer: 'Gen Alpha Image 4 Answer' },
      { answer: 'Gen Alpha Image 5 Answer' },
      { answer: 'Gen Alpha Image 6 Answer' },
      { answer: 'Gen Alpha Image 7 Answer' },
      { answer: 'Gen Alpha Image 8 Answer' },
      { answer: 'Gen Alpha Image 9 Answer' },
      { answer: 'Gen Alpha Image 10 Answer' },
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);
