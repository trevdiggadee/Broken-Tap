/*
 * GENERATION DEFINITIONS
 *
 * One entry per era shown on the main menu.
 *   id        – key used in questions.js and saved games (don't change once you have saved data)
 *   name      – full display name (gameplay screen)
 *   short     – short name shown on the menu card
 *   years     – era label shown in-game
 *   emoji     – icon on the menu card
 *   tagline   – small line on the menu card
 *   theme     – visual skin; matches body[data-theme="..."] in themes.css
 *   artwork   – >>> REPLACE ARTWORK HERE <<< optional image path for the gameplay banner,
 *               e.g. 'genx.png'. Leave null to use the built-in drawn artwork
 *               (see themes.js). If the image file is missing the drawn artwork is kept.
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});

  NTE.GENERATIONS = [
    { id: 'silent', short: 'Silent',      name: 'Silent Generation', years: '1928–1945',     emoji: '📻', tagline: 'Radio days & swing',     theme: 'silent',      artwork: null },
    { id: 'boomers', short: 'Boomers',     name: 'Baby Boomers',      years: '1946–1964',     emoji: '🚗', tagline: 'Diners & 45s',           theme: 'boomers',     artwork: null },
    { id: 'genx', short: 'Gen X',        name: 'Generation X',      years: '1965–1980',     emoji: '🕹️', tagline: 'Arcades & cassettes',    theme: 'genx',        artwork: null },
    { id: 'millennials', short: 'Millennials', name: 'Millennials',       years: '1981–1996',     emoji: '💿', tagline: 'Dial-up & Y2K',          theme: 'millennials', artwork: null },
    { id: 'genz', short: 'Gen Z',        name: 'Generation Z',      years: '1997–2012',     emoji: '📱', tagline: 'Feeds & notifications',  theme: 'genz',        artwork: null },
    { id: 'alpha', short: 'Gen Alpha',       name: 'Generation Alpha',  years: '2013–2024',     emoji: '🎮', tagline: 'Tablets & trends',       theme: 'alpha',       artwork: null }
  ];

  NTE.getGeneration = function (id) {
    return NTE.GENERATIONS.find(function (gen) { return gen.id === id; }) || null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
