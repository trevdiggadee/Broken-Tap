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
      {"image": "genx-toy-34.png", "answer": "Monopoly"},
      {"image": "genx-toy-36.png", "answer": "Sorry!"},
      {"image": "genx-toy-49.png", "answer": "Tinkertoys"},
      {"image": "genx-toy-50.png", "answer": "Meccano"},
      {"image": "genx-toy-60.png", "answer": "Mickey Mouse"},
    ],
    boomers: [
      {"image": "genx-toy-03.png", "answer": "Etch A Sketch"},
      {"image": "genx-toy-15.png", "answer": "Play-Doh"},
      {"image": "genx-toy-16.png", "answer": "Fisher-Price Chatter Telephone"},
      {"image": "genx-toy-17.png", "answer": "Troll doll"},
      {"image": "genx-toy-18.png", "answer": "Magic 8 Ball"},
      {"image": "genx-toy-19.png", "answer": "View-Master"},
      {"image": "genx-toy-20.png", "answer": "Crayola 64 crayons"},
      {"image": "genx-toy-21.png", "answer": "Snoopy"},
      {"image": "genx-toy-32.png", "answer": "The Game of Life"},
      {"image": "genx-toy-33.png", "answer": "Clue"},
      {"image": "genx-toy-35.png", "answer": "Scrabble"},
      {"image": "genx-toy-51.png", "answer": "Tonka dump truck"},
    ],
    genx: [
      {"image": "genx-toy-01.png", "answer": "Rubik's Cube"},
      {"image": "genx-toy-02.png", "answer": "Atari 2600"},
      {"image": "genx-toy-04.png", "answer": "Lite-Brite"},
      {"image": "genx-toy-09.png", "answer": "R2-D2 (Star Wars toy)"},
      {"image": "genx-toy-14.png", "answer": "Hot Wheels"},
      {"image": "genx-toy-22.png", "answer": "Speak & Spell"},
      {"image": "genx-toy-28.png", "answer": "Pac-Man"},
      {"image": "genx-toy-29.png", "answer": "Space Invaders"},
      {"image": "genx-toy-38.png", "answer": "Twister"},
      {"image": "genx-toy-39.png", "answer": "KerPlunk"},
      {"image": "genx-toy-40.png", "answer": "Connect Four"},
      {"image": "genx-toy-41.png", "answer": "UNO"},
      {"image": "genx-toy-42.png", "answer": "Skip-Bo"},
      {"image": "genx-toy-44.png", "answer": "Trouble"},
      {"image": "genx-toy-45.png", "answer": "Perfection"},
      {"image": "genx-toy-47.png", "answer": "Simon"},
      {"image": "genx-toy-53.png", "answer": "Darth Vader"},
      {"image": "genx-toy-54.png", "answer": "Boba Fett"},
      {"image": "genx-toy-57.png", "answer": "Hot Wheels track"},
      {"image": "genx-toy-58.png", "answer": "Little Tikes Cozy Coupe"},
      {"image": "genx-toy-59.png", "answer": "Kermit the Frog"},
    ],
    millennials: [
      {"image": "genx-toy-05.png", "answer": "Care Bears"},
      {"image": "genx-toy-06.png", "answer": "Cabbage Patch Kids"},
      {"image": "genx-toy-07.png", "answer": "Optimus Prime (Transformers)"},
      {"image": "genx-toy-08.png", "answer": "My Little Pony"},
      {"image": "genx-toy-10.png", "answer": "He-Man (Masters of the Universe)"},
      {"image": "genx-toy-11.png", "answer": "Castle Grayskull"},
      {"image": "genx-toy-12.png", "answer": "Teenage Mutant Ninja Turtles"},
      {"image": "genx-toy-13.png", "answer": "Ghostbusters"},
      {"image": "genx-toy-23.png", "answer": "Nintendo Entertainment System (NES)"},
      {"image": "genx-toy-24.png", "answer": "NES Zapper light gun"},
      {"image": "genx-toy-25.png", "answer": "Game Boy"},
      {"image": "genx-toy-26.png", "answer": "Sonic the Hedgehog"},
      {"image": "genx-toy-27.png", "answer": "Mario"},
      {"image": "genx-toy-30.png", "answer": "Galaga"},
      {"image": "genx-toy-31.png", "answer": "Frogger"},
      {"image": "genx-toy-37.png", "answer": "Jenga"},
      {"image": "genx-toy-43.png", "answer": "Mad Gab"},
      {"image": "genx-toy-46.png", "answer": "Bop It"},
      {"image": "genx-toy-48.png", "answer": "K'NEX"},
      {"image": "genx-toy-52.png", "answer": "Pound Puppies"},
      {"image": "genx-toy-55.png", "answer": "Power Rangers"},
      {"image": "genx-toy-56.png", "answer": "M.A.S.K."},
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
