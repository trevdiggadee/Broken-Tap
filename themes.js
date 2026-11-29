/*
 * VISUAL THEMES
 *
 * The selected generation sets <body data-theme="..."> — colours, fonts, borders and animations
 * for each theme live in themes.css. This file applies the theme and draws the era banner
 * shown on the gameplay screen.
 *
 * >>> REPLACE ARTWORK HERE <<<
 * The banners below are drawn as inline SVG. To use your own image instead, set `artwork`
 * on a generation in generations.js (e.g. 'genx.png'). It is laid over
 * the drawing; if the file is missing the drawing is shown.
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});

  const THEME_COLORS = {
    silent: '#e8dcc0', boomers: '#bfe9e4', genx: '#0a0220', millennials: '#9ad8ff',
    genz: '#0e0e16', alpha: '#fff3b0', beta: '#03060f'
  };

  const SVG_OPEN = '<svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" focusable="false">';

  // ---- helpers ----
  function rays(cx, cy, n, r, fill) {
    let out = '';
    for (let i = 0; i < n; i += 2) {
      const a1 = (i / n) * Math.PI * 2, a2 = ((i + 1) / n) * Math.PI * 2;
      out += '<path d="M' + cx + ' ' + cy + ' L' + (cx + Math.cos(a1) * r).toFixed(1) + ' ' + (cy + Math.sin(a1) * r).toFixed(1) +
        ' L' + (cx + Math.cos(a2) * r).toFixed(1) + ' ' + (cy + Math.sin(a2) * r).toFixed(1) + 'Z" fill="' + fill + '"/>';
    }
    return out;
  }
  function star(cx, cy, r, points, fill) {
    let d = '';
    for (let i = 0; i < points * 2; i++) {
      const rad = i % 2 ? r * 0.42 : r;
      const a = (Math.PI * i) / points - Math.PI / 2;
      d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rad).toFixed(1) + ' ' + (cy + Math.sin(a) * rad).toFixed(1);
    }
    return '<path d="' + d + 'Z" fill="' + fill + '"/>';
  }
  function sparkle(cx, cy, r, fill) {
    return '<path d="M' + cx + ' ' + (cy - r) + ' Q' + cx + ' ' + cy + ' ' + (cx + r) + ' ' + cy + ' Q' + cx + ' ' + cy + ' ' + cx + ' ' + (cy + r) +
      ' Q' + cx + ' ' + cy + ' ' + (cx - r) + ' ' + cy + ' Q' + cx + ' ' + cy + ' ' + cx + ' ' + (cy - r) + 'Z" fill="' + fill + '"/>';
  }

  // ---- one banner per theme ----
  const ART = {
    silent: function () {
      let grille = '';
      for (let i = 0; i < 7; i++) grille += '<line x1="12" x2="56" y1="' + (14 + i * 8) + '" y2="' + (14 + i * 8) + '" stroke="#2a1c0c" stroke-width="1.6"/>';
      return SVG_OPEN +
        '<defs><pattern id="art-perf" width="20" height="12" patternUnits="userSpaceOnUse"><rect x="5" y="3" width="10" height="6" rx="1.5" fill="#2a1c0c"/></pattern></defs>' +
        '<rect width="400" height="120" fill="#d8c8a3"/>' +
        '<rect width="400" height="12" fill="url(#art-perf)"/><rect y="108" width="400" height="12" fill="url(#art-perf)"/>' +
        '<g transform="translate(150 22)"><rect width="100" height="78" rx="10" fill="#7a4b22" stroke="#2a1c0c" stroke-width="3"/>' +
        '<rect x="8" y="8" width="52" height="62" rx="5" fill="#e8d3a2" stroke="#2a1c0c" stroke-width="2"/>' + grille +
        '<circle cx="80" cy="24" r="11" fill="#e8d3a2" stroke="#2a1c0c" stroke-width="2"/><line x1="80" y1="24" x2="86" y2="18" stroke="#2a1c0c" stroke-width="2"/>' +
        '<circle cx="80" cy="54" r="11" fill="#e8d3a2" stroke="#2a1c0c" stroke-width="2"/><line x1="80" y1="54" x2="75" y2="60" stroke="#2a1c0c" stroke-width="2"/></g>' +
        '<g fill="none" stroke="#2a1c0c" stroke-width="3" stroke-linecap="round"><path d="M132 52q-10 8 0 16"/><path d="M120 44q-18 16 0 32"/><path d="M268 52q10 8 0 16"/><path d="M280 44q18 16 0 32"/></g>' +
        '<g fill="#2a1c0c" font-family="Georgia,serif" font-size="22"><text x="48" y="48">♪</text><text x="76" y="86">♫</text><text x="316" y="50">♫</text><text x="338" y="88">♪</text></g></svg>';
    },
    boomers: function () {
      return SVG_OPEN + '<rect width="400" height="120" fill="#fff6e0"/>' +
        rays(200, 60, 36, 260, '#bfe9e4') +
        '<g>' + star(60, 60, 34, 8, '#d62839') + star(60, 60, 16, 8, '#fff6e0') + star(340, 60, 34, 8, '#d62839') + star(340, 60, 16, 8, '#fff6e0') + '</g>' +
        '<circle cx="200" cy="60" r="46" fill="#1d2a3a"/><circle cx="200" cy="60" r="38" fill="none" stroke="#3b4d63" stroke-width="2"/>' +
        '<circle cx="200" cy="60" r="31" fill="none" stroke="#3b4d63" stroke-width="2"/><circle cx="200" cy="60" r="24" fill="none" stroke="#3b4d63" stroke-width="2"/>' +
        '<circle cx="200" cy="60" r="15" fill="#d62839"/><circle cx="200" cy="60" r="3.5" fill="#fff6e0"/>' +
        '<path d="M170 30 q30 -14 60 0" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none"/>' +
        '<rect y="0" width="400" height="8" fill="#1d2a3a"/><rect y="112" width="400" height="8" fill="#1d2a3a"/></svg>';
    },
    genx: function () {
      let vlines = '', hlines = '';
      for (let i = -10; i <= 10; i++) vlines += '<line x1="200" y1="70" x2="' + (200 + i * 46) + '" y2="120" stroke="#19f3ff" stroke-opacity=".75" stroke-width="1"/>';
      [74, 78, 84, 92, 102, 114].forEach(function (y) { hlines += '<line x1="0" x2="400" y1="' + y + '" y2="' + y + '" stroke="#19f3ff" stroke-opacity=".75" stroke-width="1"/>'; });
      let cuts = '';
      [48, 55, 62].forEach(function (y, i) { cuts += '<rect x="150" y="' + y + '" width="100" height="' + (2 + i * 1.5) + '" fill="#2a0a5e"/>'; });
      return SVG_OPEN +
        '<defs><linearGradient id="art-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0220"/><stop offset="1" stop-color="#6a1b9a"/></linearGradient>' +
        '<linearGradient id="art-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffee00"/><stop offset="1" stop-color="#ff2bd6"/></linearGradient></defs>' +
        '<rect width="400" height="120" fill="url(#art-sky)"/>' +
        '<g fill="#fff" opacity=".8"><circle cx="40" cy="14" r="1.2"/><circle cx="110" cy="30" r="1"/><circle cx="330" cy="18" r="1.3"/><circle cx="370" cy="40" r="1"/><circle cx="280" cy="10" r="1"/></g>' +
        '<circle cx="200" cy="64" r="40" fill="url(#art-sun)"/>' + cuts +
        '<polygon points="0,70 40,48 70,64 110,40 150,70" fill="#1b0a3d"/><polygon points="250,70 290,44 330,66 370,50 400,70" fill="#1b0a3d"/>' +
        '<rect y="70" width="400" height="50" fill="#12063a"/>' + vlines + hlines +
        '<line x1="0" x2="400" y1="70" y2="70" stroke="#ff2bd6" stroke-width="2"/></svg>';
    },
    millennials: function () {
      return SVG_OPEN +
        '<defs><linearGradient id="art-y2k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset=".6" stop-color="#c9a7ff"/><stop offset="1" stop-color="#ffb3e6"/></linearGradient>' +
        '<radialGradient id="art-cd" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfd8ea"/><stop offset="1" stop-color="#8d9bb8"/></radialGradient></defs>' +
        '<rect width="400" height="120" fill="url(#art-y2k)"/>' +
        '<g fill="none" stroke="#fff" stroke-width="2" opacity=".85"><circle cx="50" cy="40" r="22"/><circle cx="350" cy="78" r="26"/><circle cx="90" cy="96" r="12"/><circle cx="320" cy="26" r="10"/></g>' +
        '<circle cx="200" cy="60" r="48" fill="url(#art-cd)" stroke="#6f86b8" stroke-width="2"/>' +
        '<circle cx="200" cy="60" r="36" fill="none" stroke="#ff2fa8" stroke-opacity=".55" stroke-width="6"/><circle cx="200" cy="60" r="29" fill="none" stroke="#19c3ff" stroke-opacity=".5" stroke-width="5"/>' +
        '<circle cx="200" cy="60" r="21" fill="none" stroke="#9eea1f" stroke-opacity=".5" stroke-width="5"/>' +
        '<circle cx="200" cy="60" r="10" fill="#9ad8ff" stroke="#6f86b8" stroke-width="2"/><circle cx="200" cy="60" r="4" fill="#fff"/>' +
        sparkle(120, 30, 12, '#fff') + sparkle(290, 96, 14, '#fff') + sparkle(300, 24, 8, '#fff') + sparkle(100, 92, 8, '#ff2fa8') + '</svg>';
    },
    genz: function () {
      let bars = '';
      [14, 30, 22, 44, 28, 52, 36, 20, 40, 16].forEach(function (h, i) {
        bars += '<rect x="' + (30 + i * 12) + '" y="' + (60 - h / 2) + '" width="7" height="' + h + '" rx="3.5"/>';
        bars += '<rect x="' + (250 + i * 12) + '" y="' + (60 - (60 - h) / 2 - 2) + '" width="7" height="' + (60 - h + 4) + '" rx="3.5"/>';
      });
      return SVG_OPEN +
        '<defs><linearGradient id="art-gz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b1458"/><stop offset="1" stop-color="#0e0e16"/></linearGradient>' +
        '<linearGradient id="art-gzb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22d3ee"/><stop offset=".5" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs>' +
        '<rect width="400" height="120" fill="url(#art-gz)"/>' +
        '<circle cx="60" cy="20" r="50" fill="#8b5cf6" opacity=".25"/><circle cx="350" cy="100" r="60" fill="#ec4899" opacity=".22"/>' +
        '<g fill="url(#art-gzb)">' + bars + '</g>' +
        '<rect x="172" y="12" width="56" height="96" rx="12" fill="#14141f" stroke="url(#art-gzb)" stroke-width="3"/>' +
        '<rect x="190" y="17" width="20" height="4" rx="2" fill="#3a3a52"/><path d="M193 46 L193 74 L216 60Z" fill="url(#art-gzb)"/>' +
        '<rect x="180" y="86" width="40" height="5" rx="2.5" fill="#3a3a52"/><rect x="180" y="86" width="22" height="5" rx="2.5" fill="url(#art-gzb)"/>' +
        '<text x="236" y="30" font-size="16">❤️</text><text x="140" y="96" font-size="14">✨</text></svg>';
    },
    alpha: function () {
      return SVG_OPEN + '<rect width="400" height="120" fill="#fff3b0"/>' +
        '<g fill="none" stroke-width="9"><path d="M110 112 A90 90 0 0 1 290 112" stroke="#ff4d8d"/><path d="M122 112 A78 78 0 0 1 278 112" stroke="#ffd23f"/>' +
        '<path d="M134 112 A66 66 0 0 1 266 112" stroke="#7ae582"/><path d="M146 112 A54 54 0 0 1 254 112" stroke="#4cc9f0"/></g>' +
        '<g fill="#fff" stroke="#2b1055" stroke-width="3"><ellipse cx="96" cy="100" rx="34" ry="14"/><ellipse cx="304" cy="100" rx="34" ry="14"/></g>' +
        star(40, 30, 16, 5, '#ff4d8d') + star(360, 28, 14, 5, '#4cc9f0') + star(330, 70, 9, 5, '#ffd23f') + star(70, 66, 9, 5, '#7ae582') +
        '<g stroke="#2b1055" stroke-width="3" stroke-linejoin="round"><rect x="170" y="56" width="60" height="34" rx="16" fill="#7c4dff"/>' +
        '<path d="M184 66v14M177 73h14" stroke="#fff" stroke-linecap="round"/><circle cx="212" cy="68" r="4" fill="#ffd23f"/><circle cx="220" cy="78" r="4" fill="#ff4d8d"/></g>' +
        '<path d="M20 60 q10 -14 20 0 t20 0" stroke="#ff4d8d" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<path d="M340 52 q10 -14 20 0 t20 0" stroke="#4cc9f0" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
    },
    beta: function () {
      let hex = '';
      [[40, 30], [78, 52], [40, 74], [360, 30], [322, 52], [360, 74]].forEach(function (p) {
        let pts = '';
        for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i; pts += (p[0] + Math.cos(a) * 18).toFixed(1) + ',' + (p[1] + Math.sin(a) * 18).toFixed(1) + ' '; }
        hex += '<polygon points="' + pts + '" fill="none" stroke="#7df9ff" stroke-opacity=".5" stroke-width="1.5"/>';
      });
      let scan = '';
      for (let y = 4; y < 120; y += 6) scan += '<line x1="0" x2="400" y1="' + y + '" y2="' + y + '" stroke="#7df9ff" stroke-opacity=".06"/>';
      return SVG_OPEN +
        '<defs><radialGradient id="art-core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#7df9ff"/><stop offset="1" stop-color="#7df9ff" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="art-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03060f"/><stop offset="1" stop-color="#0b2a44"/></linearGradient></defs>' +
        '<rect width="400" height="120" fill="url(#art-bg)"/>' + hex + scan +
        '<g fill="none" stroke="#7df9ff" stroke-opacity=".6" stroke-width="1.5"><ellipse cx="200" cy="60" rx="150" ry="34"/><ellipse cx="200" cy="60" rx="110" ry="24"/><ellipse cx="200" cy="60" rx="70" ry="14"/></g>' +
        '<circle cx="200" cy="60" r="30" fill="url(#art-core)"/><circle cx="200" cy="60" r="7" fill="#fff"/>' +
        '<circle cx="350" cy="60" r="5" fill="#7cff6b"/><circle cx="130" cy="75" r="4" fill="#00e5ff"/><circle cx="272" cy="48" r="3.5" fill="#7cff6b"/></svg>';
    }
  };

  /** Switch the whole page skin to a generation's theme. */
  function apply(gen) {
    const theme = gen && ART[gen.theme] ? gen.theme : 'genx';
    document.body.setAttribute('data-theme', theme);
    const meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', THEME_COLORS[theme]);
  }

  /** Draw the era banner on the gameplay screen. */
  function renderArt(gen, container) {
    if (!container) return;
    const draw = ART[gen.theme] || ART.genx;
    container.innerHTML = draw();
    if (gen.artwork) {
      const img = document.createElement('img');
      img.className = 'era-art-img';
      img.alt = '';
      img.onerror = function () { img.remove(); };   // missing file: keep the drawn banner
      img.src = gen.artwork;
      container.appendChild(img);
    }
  }

  NTE.Themes = { apply: apply, renderArt: renderArt };
})(typeof window !== 'undefined' ? window : globalThis);
