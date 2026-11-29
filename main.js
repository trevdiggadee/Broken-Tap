/*
 * Bootstrap: wire up the UI, then resume a saved game or show the main menu.
 */
(function (g) {
  'use strict';
  const NTE = g.NTE;

  function start() {
    NTE.UI.init();
    NTE.UI.route();
  }

  // Never leave audio running when the tab is hidden or the page is closed.
  document.addEventListener('visibilitychange', function () { if (document.hidden) NTE.Sound.stopAll(); });
  g.addEventListener('pagehide', function () { NTE.Sound.stopAll(); });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(window);
