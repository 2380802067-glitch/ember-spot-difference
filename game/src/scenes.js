// scenes.js — six hand-drawn procedural scenes for Ember Atelier.
// Every scene is painted by code into a 604x520 panel. The right-hand panel
// repaints the same scene with a set of "alterations" switched on: each
// alteration is one spot-the-difference (missing, added, recoloured, moved
// or resized object), declared in the scene's diffs list with its centre
// and hit radius so the game logic and the painter never disagree.

export const PW = 604; // panel width  (logical px)
export const PH = 520; // panel height (logical px)

// Deterministic scatter (stars, books, leaves) — identical in both panels.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Small drawing kit shared by every painter.
function kit(c) {
  const k = {
    c,
    fill(col) { c.fillStyle = col; return k; },
    stroke(col, w = 2) { c.strokeStyle = col; c.lineWidth = w; return k; },
    rect(x, y, w, h, col) { if (col) c.fillStyle = col; c.fillRect(x, y, w, h); return k; },
    rr(x, y, w, h, r, col) {
      if (col) c.fillStyle = col;
      c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); return k;
    },
    rrs(x, y, w, h, r, col, lw = 2) {
      c.strokeStyle = col; c.lineWidth = lw;
      c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke(); return k;
    },
    circ(x, y, r, col) {
      if (col) c.fillStyle = col;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); return k;
    },
    circs(x, y, r, col, lw = 2) {
      c.strokeStyle = col; c.lineWidth = lw;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); return k;
    },
    ell(x, y, rx, ry, col, rot = 0) {
      if (col) c.fillStyle = col;
      c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill(); return k;
    },
    line(x1, y1, x2, y2, col, w = 2) {
      c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); return k;
    },
    poly(pts, col) {
      if (col) c.fillStyle = col;
      c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
      c.closePath(); c.fill(); return k;
    },
    grad(x, y, w, h, stops) {
      const g = c.createLinearGradient(x, y, x, y + h);
      for (const [o, col] of stops) g.addColorStop(o, col);
      c.fillStyle = g; c.fillRect(x, y, w, h); return k;
    },
    glow(x, y, r, col) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); return k;
    },
    text(str, x, y, font, col, align = 'center') {
      c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle';
      c.fillText(str, x, y); return k;
    },
    star(x, y, r, col, rot = -Math.PI / 2) {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = rot + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
        pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
      }
      return k.poly(pts, col);
    },
    heart(x, y, s, col) {
      c.fillStyle = col; c.beginPath();
      c.moveTo(x, y + s * 0.9);
      c.bezierCurveTo(x - s * 1.3, y, x - s * 0.7, y - s, x, y - s * 0.25);
      c.bezierCurveTo(x + s * 0.7, y - s, x + s * 1.3, y, x, y + s * 0.9);
      c.fill(); return k;
    },
  };
  return k;
}

const SERIF = "Georgia,'DejaVu Serif',serif";

// ---------------------------------------------------------------- workshop
function paintWorkshop(c, alt) {
  const k = kit(c), A = (id) => alt.has(id), R = rng(11);
  k.grad(0, 0, PW, PH, [[0, '#3d2c3f'], [0.7, '#4a3348'], [1, '#38263a']]); // wall
  for (let i = 0; i < 40; i++) k.circ(R() * PW, R() * 360, 1.4, 'rgba(255,220,180,0.10)');
  k.rect(0, 402, PW, 118, '#5a3d2b'); // floor
  for (let i = 0; i < 7; i++) k.line(0, 420 + i * 16, PW, 420 + i * 16, 'rgba(0,0,0,0.18)', 2);
  k.ell(300, 472, 210, 36, '#7a3049'); k.ell(300, 472, 176, 27, '#93405c'); // rug
  k.ell(300, 472, 120, 17, '#a8546e');
  // window with night sky
  k.rr(36, 44, 168, 208, 10, '#2a1e33'); k.rr(46, 54, 148, 188, 6, '#1c2a4d');
  k.grad(46, 54, 148, 188, [[0, '#16264a'], [1, '#2c4470']]);
  for (let i = 0; i < 26; i++) k.circ(54 + R() * 132, 62 + R() * 120, 1.6, '#ffe9b8');
  if (!A('moon')) { k.circ(158, 92, 21, '#f6e3ae'); k.circ(149, 86, 18, '#22355c'); }
  else k.circ(158, 92, 21, '#f6e3ae'); // full moon instead of crescent
  k.poly([[46, 242], [90, 196], [128, 226], [160, 200], [194, 242]], '#141f38');
  k.line(120, 54, 120, 242, '#2a1e33', 7); k.line(46, 148, 194, 148, '#2a1e33', 7);
  k.rr(28, 248, 184, 12, 4, '#6b4a33');
  // plant on sill (flower appears / vanishes)
  k.poly([[66, 248], [74, 222], [102, 222], [110, 248]], '#b85c38');
  for (let i = 0; i < 6; i++) {
    const a = -0.4 - i * 0.42;
    k.ell(88 + Math.cos(a) * 20, 214 + Math.sin(a) * 16, 13, 6, i % 2 ? '#4e7d4a' : '#5d9153', a);
  }
  if (!A('flower')) { k.circ(88, 196, 8, '#e86a92'); k.circ(88, 196, 3.5, '#ffd166'); }
  // bunting across the top
  const flagCols = ['#e86a92', '#ffd166', '#6ec1a7', '#7aa5e8', '#e88a5a'];
  c.strokeStyle = 'rgba(255,240,210,0.55)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(210, 26); c.quadraticCurveTo(400, 74, 592, 22); c.stroke();
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = 222 + t * 356, y = 30 + Math.sin(t * Math.PI) * 30;
    let col = flagCols[i % 5];
    if (A('flag') && i === 4) col = '#b388e8';
    k.poly([[x, y], [x + 26, y + 3], [x + 13, y + 30]], col);
  }
  // wall clock (hands move)
  k.circ(508, 108, 40, '#f3e5cf'); k.circs(508, 108, 40, '#6b4a33', 7);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    k.circ(508 + Math.sin(a) * 31, 108 - Math.cos(a) * 31, i % 3 ? 1.8 : 3, '#6b4a33');
  }
  const ha = A('clock') ? 2.6 : 5.2, ma = A('clock') ? 0.4 : 3.9;
  k.line(508, 108, 508 + Math.sin(ha) * 19, 108 - Math.cos(ha) * 19, '#43302a', 5);
  k.line(508, 108, 508 + Math.sin(ma) * 28, 108 - Math.cos(ma) * 28, '#43302a', 3.5);
  k.circ(508, 108, 4, '#b85c38');
  // framed picture (sun <-> heart)
  k.rr(252, 66, 104, 84, 5, '#6b4a33'); k.rr(260, 74, 88, 68, 3, '#f6ead2');
  k.rect(260, 116, 88, 26, '#8fbf7f');
  if (!A('picture')) { k.circ(304, 98, 13, '#ffb340'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.line(304 + Math.cos(a) * 17, 98 + Math.sin(a) * 17, 304 + Math.cos(a) * 22, 98 + Math.sin(a) * 22, '#ffb340', 3); } }
  else k.heart(304, 100, 15, '#d94f70');
  k.poly([[266, 142], [292, 112], [312, 142]], '#5d9153');
  k.poly([[300, 142], [326, 118], [346, 142]], '#4e7d4a');
  // shelves with books and jars
  const bookCols = ['#c0504d', '#4d7dc0', '#58a05c', '#d9a441', '#8a5fb0', '#4da8a0', '#c0734d'];
  for (const sy of [196, 262]) {
    k.rr(238, sy + 44, 330, 10, 3, '#6b4a33');
    let x = 248;
    while (x < 540) {
      const w = 13 + R() * 9, h = 32 + R() * 12;
      let col = bookCols[Math.floor(R() * bookCols.length)];
      if (A('book') && sy === 196 && x > 380 && x < 420) col = '#f2e3c6';
      k.rr(x, sy + 44 - h, w, h, 2, col);
      k.rect(x + 2, sy + 44 - h + 5, w - 4, 3, 'rgba(255,255,255,0.35)');
      x += w + 3;
      if (R() < 0.16) x += 26; // gap for a jar
    }
  }
  // jars on lower shelf (one vanishes)
  const jar = (x, y, col) => {
    k.rr(x, y - 34, 24, 34, 6, 'rgba(210,230,240,0.5)');
    k.ell(x + 12, y - 12, 9, 11, col); k.rr(x + 3, y - 40, 18, 8, 3, '#8a5a3b');
  };
  jar(292, 306, '#e86a92'); jar(452, 306, '#ffd166');
  if (!A('jar')) jar(516, 306, '#6ec1a7');
  k.circ(368, 286, 17, '#7aa5e8'); k.ell(362, 280, 6, 4, 'rgba(255,255,255,0.5)', -0.6); // globe-ish orb
  // workbench
  k.rr(70, 356, 464, 18, 4, '#7d5638'); k.rect(88, 374, 16, 66, '#5f4028');
  k.rect(500, 374, 16, 66, '#5f4028'); k.rect(88, 414, 428, 10, '#6b4a33');
  // lamp (shade recolours, glow follows)
  const lampCol = A('lamp') ? '#4da8a0' : '#e88a5a';
  k.glow(150, 300, 95, A('lamp') ? 'rgba(120,220,205,0.30)' : 'rgba(255,190,110,0.34)');
  k.line(150, 356, 150, 300, '#43302a', 6);
  k.poly([[118, 302], [182, 302], [166, 262], [134, 262]], lampCol);
  k.ell(150, 302, 32, 6, '#fff3cf'); k.ell(150, 358, 26, 6, '#43302a');
  // teapot + mug (mug stripes vanish)
  k.ell(268, 336, 30, 21, '#4d7dc0'); k.circ(268, 314, 6, '#2f4d78');
  k.poly([[240, 330], [218, 318], [240, 344]], '#4d7dc0');
  c.strokeStyle = '#2f4d78'; c.lineWidth = 6;
  c.beginPath(); c.arc(300, 334, 13, -1.1, 1.1); c.stroke();
  k.rr(330, 326, 30, 30, 5, '#e8e3d5');
  if (!A('mug')) { k.rect(330, 334, 30, 5, '#d94f70'); k.rect(330, 345, 30, 5, '#d94f70'); }
  c.strokeStyle = '#b8b0a0'; c.lineWidth = 5;
  c.beginPath(); c.arc(364, 341, 9, -1.2, 1.2); c.stroke();
  // tools + paper + candle
  k.rr(396, 330, 74, 26, 3, '#f6ead2'); k.line(404, 339, 462, 339, '#b8a888', 2);
  k.line(404, 347, 448, 347, '#b8a888', 2);
  if (!A('scissors')) {
    k.circs(492, 344, 7, '#c0c8d0', 3); k.circs(492, 330, 7, '#c0c8d0', 3);
    k.line(498, 340, 522, 322, '#c0c8d0', 3.5); k.line(498, 334, 522, 352, '#c0c8d0', 3.5);
  }
  k.rr(206, 330, 12, 26, 3, '#f3e5cf'); k.ell(212, 324, 5, 9, '#ffb340');
  k.glow(212, 322, 34, 'rgba(255,180,80,0.35)');
  // sleeping cat on the rug (tail tip / patch changes)
  k.ell(452, 466, 52, 24, '#e8a35c'); k.circ(406, 452, 22, '#e8a35c');
  k.poly([[390, 438], [394, 420], [406, 434]], '#e8a35c');
  k.poly([[408, 432], [420, 418], [424, 438]], '#e8a35c');
  k.poly([[393, 434], [396, 425], [403, 433]], '#d94f70');
  if (A('cat')) k.ell(466, 458, 20, 13, '#f6ead2'); // cream patch appears
  for (let i = 0; i < 3; i++) k.line(438 + i * 16, 446, 434 + i * 16, 462, 'rgba(160,90,40,0.6)', 4);
  c.strokeStyle = '#e8a35c'; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(500, 472); c.quadraticCurveTo(540, 478, 538, 448); c.stroke();
  k.circ(538, 446, 7, A('cat') ? '#f6ead2' : '#c97e3f');
  k.line(394, 452, 404, 452, '#43302a', 3); k.circ(400, 460, 3, '#d94f70');
  k.text('z', 382, 424, `italic 20px ${SERIF}`, 'rgba(255,240,210,0.8)');
  k.text('z', 368, 406, `italic 15px ${SERIF}`, 'rgba(255,240,210,0.55)');
}

// ------------------------------------------------------------------ harbor
function paintHarbor(c, alt) {
  const k = kit(c), A = (id) => alt.has(id), R = rng(23);
  k.grad(0, 0, PW, 330, [[0, '#2b2a55'], [0.55, '#7a4468'], [0.85, '#e07856'], [1, '#f2a65a']]);
  for (let i = 0; i < 34; i++) k.circ(R() * PW, R() * 130, 1.5, 'rgba(255,240,200,0.8)');
  k.glow(300, 318, 130, 'rgba(255,170,90,0.5)');
  k.circ(300, 322, 40, '#ffd98a'); k.circ(300, 322, 33, '#ffe9b0'); // setting sun
  const cloud = (x, y, s, col) => {
    k.ell(x, y, 46 * s, 15 * s, col); k.ell(x - 30 * s, y + 5 * s, 30 * s, 11 * s, col);
    k.ell(x + 32 * s, y + 4 * s, 32 * s, 12 * s, col); k.ell(x + 2 * s, y - 10 * s, 28 * s, 13 * s, col);
  };
  cloud(110, 84, 1, 'rgba(90,60,100,0.85)'); cloud(478, 64, 0.8, 'rgba(90,60,100,0.8)');
  cloud(392, 140, 0.65, 'rgba(200,110,110,0.55)');
  if (!A('cloud')) cloud(168, 168, 0.6, 'rgba(220,130,120,0.5)');
  // gulls (one vanishes)
  const gull = (x, y, s) => {
    c.strokeStyle = '#2e2440'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 13 * s, y); c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
    c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y); c.stroke();
  };
  gull(96, 150, 1); gull(150, 128, 0.8); gull(520, 158, 0.9);
  if (!A('gull')) gull(442, 196, 0.95);
  // distant headland + lighthouse (stripe recolours, beam toggles)
  k.poly([[0, 330], [0, 268], [70, 244], [150, 272], [196, 330]], '#3a2c50');
  k.poly([[56, 252], [70, 150], [94, 150], [108, 252]], '#f3e5cf');
  k.poly([[62, 216], [102, 216], [106, 244], [58, 244]], A('lighthouse') ? '#4d7dc0' : '#d94f4f');
  k.poly([[66, 178], [98, 178], [100, 196], [64, 196]], A('lighthouse') ? '#4d7dc0' : '#d94f4f');
  k.rr(64, 128, 36, 24, 3, '#43302a'); k.circ(82, 140, 8, '#ffe9a8');
  k.poly([[58, 128], [106, 128], [82, 106]], '#43302a');
  k.glow(82, 140, 46, 'rgba(255,230,150,0.45)');
  if (!A('beam')) k.poly([[90, 136], [300, 96], [300, 150], [90, 146]], 'rgba(255,236,170,0.20)');
  // harbor houses right (a window lights / darkens)
  const house = (x, y, w, h, col, roof) => {
    k.rect(x, y, w, h, col); k.poly([[x - 5, y], [x + w / 2, y - 26], [x + w + 5, y]], roof);
  };
  house(448, 262, 62, 68, '#8a5a6e', '#43304a'); house(516, 248, 70, 82, '#6e5a8a', '#382a44');
  house(398, 282, 48, 48, '#a06a5a', '#4a3040');
  const win = (x, y, lit) => k.rr(x, y, 13, 17, 2, lit ? '#ffd98a' : '#2e2440');
  win(462, 280, true); win(486, 280, false); win(462, 306, false);
  win(532, 268, true); win(556, 268, !A('window')); win(532, 298, false); win(556, 298, true);
  win(414, 298, true);
  // sea
  k.grad(0, 330, PW, 190, [[0, '#c96a5a'], [0.25, '#6a4a72'], [1, '#2c2a55']]);
  for (let i = 0; i < 60; i++) {
    const y = 340 + R() * 165, x = R() * PW, w = 14 + R() * 30;
    const near = Math.abs(x - 300) < 70;
    k.line(x, y, x + w, y, near ? 'rgba(255,205,130,0.75)' : 'rgba(190,180,230,0.35)', 2.5);
  }
  // big sailboat (sail stripe + flag change)
  k.poly([[196, 402], [318, 402], [296, 434], [220, 434]], '#7a3b3b');
  k.rect(196, 394, 122, 10, '#a8544a'); k.line(257, 402, 257, 252, '#43302a', 5);
  k.poly([[263, 258], [263, 392], [322, 392]], '#f6ead2');
  k.poly([[263, 300], [263, 330], [296, 330]], A('sail') ? '#4da8a0' : '#d94f70');
  k.poly([[251, 268], [251, 392], [200, 392]], '#efe0c4');
  k.poly([[251, 320], [251, 348], [222, 348]], '#7aa5e8');
  k.poly([[257, 252], [257, 232], [282, 242]], A('flag') ? '#ffd166' : '#d94f4f');
  k.circ(232, 416, 6, '#ffd98a'); k.circ(257, 416, 6, '#2e2440'); k.circ(282, 416, 6, '#ffd98a');
  // small boat right (lantern toggles)
  k.poly([[420, 448], [512, 448], [494, 472], [440, 472]], '#3f5a6e');
  k.line(466, 448, 466, 372, '#43302a', 4);
  k.poly([[471, 378], [471, 442], [508, 442]], '#e8dcc2');
  k.poly([[461, 388], [461, 442], [430, 442]], '#d9c9a8');
  if (!A('lantern')) { k.circ(466, 362, 7, '#ffe9a8'); k.glow(466, 362, 30, 'rgba(255,230,150,0.5)'); }
  else k.circ(466, 362, 7, '#5a4a5e');
  // buoy (recolours) + jumping fish (appears)
  k.poly([[120, 470], [146, 470], [138, 440], [128, 440]], A('buoy') ? '#58a05c' : '#d94f4f');
  k.rect(124, 452, 18, 7, '#f6ead2'); k.circ(133, 434, 5, '#ffe9a8');
  k.ell(133, 476, 26, 5, 'rgba(220,210,255,0.4)');
  if (A('fish')) {
    k.ell(360, 452, 20, 9, '#9fd8e8', -0.5);
    k.poly([[376, 442], [392, 432], [390, 452]], '#7ab8cc');
    k.circ(348, 448, 2.6, '#2e2440');
    k.ell(366, 472, 24, 4, 'rgba(220,210,255,0.45)');
  }
  // pier foreground with posts, barrels, crate
  k.rect(0, 486, PW, 34, '#4a3040');
  for (let i = 0; i < 10; i++) k.line(i * 64, 486, i * 64, 520, 'rgba(0,0,0,0.25)', 3);
  k.rect(0, 486, PW, 6, '#6e4a52');
  const barrel = (x, y) => {
    k.rr(x, y, 34, 42, 8, '#8a5a3b'); k.rect(x, y + 8, 34, 5, '#5f4028'); k.rect(x, y + 29, 34, 5, '#5f4028');
  };
  barrel(28, 444); barrel(66, 452);
  if (!A('barrel')) barrel(540, 446);
  k.rr(492, 458, 40, 30, 3, '#a8763e'); k.line(492, 458, 532, 488, '#7d5638', 3);
  k.line(532, 458, 492, 488, '#7d5638', 3);
}

// -------------------------------------------------------------- greenhouse
function paintGreenhouse(c, alt) {
  const k = kit(c), A = (id) => alt.has(id), R = rng(37);
  k.grad(0, 0, PW, PH, [[0, '#bfe3d8'], [0.6, '#d9efdc'], [1, '#b7d9b0']]);
  k.glow(500, 70, 150, 'rgba(255,240,180,0.65)'); k.circ(500, 70, 34, '#fff3bf');
  // glasshouse frame: arched panes
  c.strokeStyle = 'rgba(70,110,95,0.75)'; c.lineWidth = 5;
  for (const x of [70, 180, 302, 424, 534]) {
    c.beginPath(); c.moveTo(x, 470); c.lineTo(x, 150);
    c.quadraticCurveTo(x, 60, 302, 34); c.stroke();
  }
  for (const y of [150, 250, 350]) k.line(24, y, 580, y, 'rgba(70,110,95,0.55)', 4);
  k.line(24, 470, 580, 470, '#4a6e5c', 7);
  for (let i = 0; i < 24; i++) k.circ(R() * PW, R() * 300, 2, 'rgba(255,255,255,0.5)');
  // hanging pots (one flower recolours)
  const hang = (x, y, col) => {
    k.line(x, 40, x, y, 'rgba(70,90,70,0.8)', 2.5);
    k.poly([[x - 24, y], [x + 24, y], [x + 16, y + 30], [x - 16, y + 30]], '#b85c38');
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i * 0.14);
      k.ell(x + Math.cos(a) * 24, y + 4 + Math.sin(a) * 16, 12, 6, i % 2 ? '#4e8d4a' : '#63a857', a - 1.2);
    }
    k.circ(x - 12, y - 4, 7, col); k.circ(x + 10, y - 8, 8, col); k.circ(x + 1, y + 2, 6, col);
  };
  hang(120, 108, '#e86a92'); hang(302, 84, A('hanging') ? '#7aa5e8' : '#ffd166'); hang(478, 112, '#b388e8');
  // big monstera left (a leaf vanishes)
  k.poly([[52, 470], [66, 404], [142, 404], [156, 470]], '#a8502f');
  k.rect(60, 396, 88, 14, '#c0653f');
  const leaf = (x, y, s, rot, col) => {
    k.ell(x, y, 34 * s, 20 * s, col, rot);
    k.line(x - Math.cos(rot) * 30 * s, y - Math.sin(rot) * 30 * s,
      x + Math.cos(rot) * 30 * s, y + Math.sin(rot) * 30 * s, 'rgba(30,70,35,0.55)', 2.5);
  };
  k.line(104, 404, 84, 330, '#3d7040', 5); k.line(104, 404, 140, 318, '#3d7040', 5);
  k.line(104, 404, 104, 300, '#3d7040', 5);
  leaf(72, 316, 1.15, -0.7, '#3f8a4c'); leaf(150, 304, 1.05, 0.6, '#4c9a55');
  leaf(104, 282, 1.2, -0.1, '#357a42');
  if (!A('leaf')) leaf(52, 362, 0.85, -1.1, '#4c9a55');
  leaf(158, 356, 0.8, 1.0, '#3f8a4c');
  // flower bench centre (tulip recolours, one pot stripe)
  k.rr(196, 392, 240, 14, 4, '#7d5638'); k.rect(210, 406, 12, 58, '#5f4028');
  k.rect(408, 406, 12, 58, '#5f4028');
  const tulip = (x, col) => {
    k.line(x, 392, x, 348, '#3d7040', 4);
    k.ell(x - 9, 374, 11, 5, '#4c9a55', -0.7); k.ell(x + 9, 380, 11, 5, '#4c9a55', 0.7);
    k.poly([[x - 11, 350], [x - 11, 326], [x - 4, 336], [x, 322], [x + 4, 336], [x + 11, 326], [x + 11, 350]], col);
    k.ell(x, 350, 11, 5, col);
  };
  const pot = (x, stripe) => {
    k.poly([[x - 20, 392], [x + 20, 392], [x + 14, 356], [x - 14, 356]], '#c0653f');
    if (stripe) k.rect(x - 17, 370, 34, 10, '#f6ead2');
  };
  for (const sx of [212, 394]) {
    k.poly([[sx - 13, 392], [sx + 13, 392], [sx + 9, 370], [sx - 9, 370]], '#4da8a0');
    for (let i = 0; i < 5; i++) {
      const a = -0.5 - i * 0.55;
      k.ell(sx + Math.cos(a) * 11, 364 + Math.sin(a) * 9, 9, 5, i % 2 ? '#63a857' : '#4c9a55', a);
    }
  }
  pot(238, false); tulip(238, '#e86a92');
  pot(302, !A('pot')); tulip(302, A('tulip') ? '#b388e8' : '#ffb340');
  pot(366, false); tulip(366, '#e84f4f');
  // watering can (recolours)
  const canCol = A('can') ? '#d94f70' : '#4da8a0';
  k.rr(452, 420, 56, 44, 8, canCol);
  k.poly([[452, 436], [414, 408], [424, 398], [452, 420]], canCol);
  k.ell(420, 402, 12, 7, canCol, -0.7);
  c.strokeStyle = canCol; c.lineWidth = 7;
  c.beginPath(); c.arc(516, 442, 17, -1.3, 1.3); c.stroke();
  k.line(466, 420, 466, 404, canCol, 7); k.line(494, 420, 494, 404, canCol, 7);
  k.line(466, 404, 494, 404, canCol, 7);
  // butterfly (moves / vanishes) and bird (recolours)
  if (!A('butterfly')) {
    const bx = 404, by = 210;
    k.ell(bx - 15, by - 8, 16, 10, '#b388e8', -0.6); k.ell(bx + 15, by - 8, 16, 10, '#b388e8', 0.6);
    k.ell(bx - 12, by + 9, 12, 8, '#d3aef2', 0.5); k.ell(bx + 12, by + 9, 12, 8, '#d3aef2', -0.5);
    k.ell(bx, by, 4, 15, '#43304a'); k.circ(bx, by - 16, 5, '#43304a');
  }
  const birdCol = A('bird') ? '#e88a5a' : '#4d7dc0';
  k.ell(196, 238, 20, 14, birdCol, -0.25); k.circ(214, 226, 11, birdCol);
  k.poly([[224, 226], [238, 230], [224, 234]], '#ffb340');
  k.circ(217, 223, 2.6, '#22303a');
  k.ell(192, 240, 13, 7, 'rgba(255,255,255,0.35)', -0.4);
  k.poly([[178, 246], [156, 258], [180, 256]], birdCol);
  k.line(150, 272, 262, 262, '#7d5638', 6);
  for (let i = 0; i < 5; i++) k.ell(168 + i * 24, 258 - (i % 2) * 8, 11, 5, '#63a857', -0.5 + i * 0.2);
  // path stones (one changes shape) + grass tufts + small flowers
  k.rect(0, 470, PW, 50, '#8fbf7f');
  const stone = (x, y, rx) => k.ell(x, y, rx, 11, '#c9c2b2');
  stone(120, 494, 34); stone(228, 502, 38); stone(340, 494, A('stone') ? 20 : 36); stone(452, 502, 38);
  for (let i = 0; i < 46; i++) {
    const x = R() * PW, y = 474 + R() * 42;
    k.line(x, y, x - 3, y - 10, '#5d9a52', 2.5); k.line(x, y, x + 3, y - 12, '#6fae60', 2.5);
  }
  const cols = ['#e86a92', '#ffd166', '#ffffff', '#b388e8'];
  for (let i = 0; i < 16; i++) {
    const x = 20 + R() * 560, y = 478 + R() * 34;
    k.circ(x, y, 4, cols[i % 4]); k.circ(x, y, 1.8, '#ffb340');
  }
  // snail on a stone (appears)
  if (A('snail')) {
    k.ell(452, 486, 20, 8, '#d9c9a8'); k.circ(440, 476, 13, '#c0734d');
    k.circs(440, 476, 8, '#8a4f2a', 2.5); k.circs(440, 476, 3.5, '#8a4f2a', 2);
    k.line(466, 480, 472, 466, '#d9c9a8', 3); k.circ(472, 464, 3, '#43302a');
  }
  // sunbeam
  k.poly([[430, 40], [560, 40], [470, 470], [330, 470]], 'rgba(255,246,200,0.16)');
}

// ------------------------------------------------------------------- cabin
function paintCabin(c, alt) {
  const k = kit(c), A = (id) => alt.has(id), R = rng(41);
  k.grad(0, 0, PW, 360, [[0, '#141c3d'], [0.7, '#2c3a66'], [1, '#46588a']]);
  for (let i = 0; i < 70; i++) k.circ(R() * PW, R() * 250, R() < 0.12 ? 2.4 : 1.4, '#fff6d8');
  if (!A('moon')) { k.circ(84, 78, 30, '#f6e3ae'); k.circ(70, 68, 26, '#1a2447'); }
  else { k.circ(84, 78, 30, '#f6e3ae'); k.circ(74, 88, 6, 'rgba(200,170,110,0.5)'); k.circ(96, 66, 4.5, 'rgba(200,170,110,0.5)'); }
  k.glow(84, 78, 70, 'rgba(246,227,174,0.30)');
  // mountains
  k.poly([[0, 330], [120, 180], [250, 330]], '#33436e');
  k.poly([[86, 222], [120, 180], [156, 224], [136, 214], [120, 228], [104, 212]], '#e8eef8');
  k.poly([[380, 330], [500, 196], [604, 330]], '#2c3a63');
  k.poly([[468, 232], [500, 196], [534, 234], [516, 224], [500, 238], [484, 222]], '#e8eef8');
  // snowy ground
  k.grad(0, 330, PW, 190, [[0, '#dfe9f6'], [1, '#b9cbe4']]);
  k.ell(120, 400, 220, 42, 'rgba(255,255,255,0.55)'); k.ell(500, 440, 240, 48, 'rgba(255,255,255,0.45)');
  // pine trees (one gains a star)
  const pine = (x, y, s) => {
    k.rect(x - 5 * s, y - 16 * s, 10 * s, 18 * s, '#5f4028');
    for (let i = 0; i < 3; i++) {
      const w = (52 - i * 13) * s, yy = y - 14 * s - i * 34 * s;
      k.poly([[x - w, yy], [x + w, yy], [x, yy - 52 * s]], i % 2 ? '#2c5a44' : '#35704f');
      k.poly([[x - w * 0.55, yy - 26 * s], [x + w * 0.55, yy - 26 * s], [x, yy - 52 * s]], 'rgba(240,246,255,0.85)');
    }
  };
  pine(52, 420, 1.15); pine(128, 448, 0.85); pine(548, 428, 1.25); pine(478, 458, 0.8);
  if (A('treestar')) k.star(548, 428 - 14 * 1.25 - 2 * 34 * 1.25 - 52 * 1.25, 13, '#ffd166');
  // owl on a branch (vanishes)
  if (!A('owl')) {
    k.line(492, 330, 566, 318, '#5f4028', 7);
    k.ell(530, 302, 17, 21, '#8a6a4a'); k.circ(530, 282, 14, '#9a7a56');
    k.circ(524, 282, 5.5, '#fff6d8'); k.circ(536, 282, 5.5, '#fff6d8');
    k.circ(524, 282, 2.6, '#22303a'); k.circ(536, 282, 2.6, '#22303a');
    k.poly([[526, 288], [534, 288], [530, 294]], '#ffb340');
    k.ell(530, 308, 10, 12, '#d9c9a8');
  }
  // cabin
  k.rr(196, 300, 216, 138, 4, '#7a5233');
  for (let i = 0; i < 6; i++) k.line(196, 322 + i * 20, 412, 322 + i * 20, 'rgba(60,35,18,0.45)', 3);
  k.poly([[178, 306], [304, 222], [430, 306]], '#5f4028');
  k.poly([[178, 306], [304, 222], [430, 306], [412, 306], [304, 238], [196, 306]], '#eef3fb');
  // chimney + smoke (puff count changes)
  k.rect(356, 232, 30, 52, '#8a5a4a'); k.rect(350, 224, 42, 12, '#eef3fb');
  const puffs = A('smoke') ? 2 : 4;
  for (let i = 0; i < puffs; i++)
    k.circ(371 + i * 15, 208 - i * 24, 11 + i * 5, `rgba(235,240,250,${0.85 - i * 0.16})`);
  // door with wreath (bow recolours) + windows (curtain toggles)
  k.rr(282, 352, 48, 86, 20, '#a03d3d'); k.circ(320, 398, 4, '#ffd166');
  k.circs(306, 378, 13, '#35704f', 7);
  k.circ(296, 368, 3.4, '#d94f4f'); k.circ(316, 368, 3.4, '#d94f4f'); k.circ(306, 390, 3.4, '#d94f4f');
  k.poly([[306, 392], [294, 404], [306, 402]], A('wreath') ? '#7aa5e8' : '#ffd166');
  k.poly([[306, 392], [318, 404], [306, 402]], A('wreath') ? '#7aa5e8' : '#ffd166');
  const winLit = (x, y, curtain) => {
    k.rr(x, y, 46, 46, 4, '#ffd98a'); k.glow(x + 23, y + 23, 52, 'rgba(255,205,120,0.4)');
    if (curtain) { k.poly([[x, y], [x + 18, y], [x + 10, y + 46], [x, y + 46]], '#c0506e'); k.poly([[x + 46, y], [x + 28, y], [x + 36, y + 46], [x + 46, y + 46]], '#c0506e'); }
    k.line(x + 23, y, x + 23, y + 46, '#5f4028', 4); k.line(x, y + 23, x + 46, y + 23, '#5f4028', 4);
    k.rrs(x, y, 46, 46, 4, '#5f4028', 5);
  };
  winLit(216, 330, !A('curtain')); winLit(348, 330, true);
  // wood pile + lantern by the door (lantern toggles)
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - (r === 2 ? 1 : 0); i++) {
    const x = 226 + i * 22 + r * 10, y = 428 - r * 17;
    k.circ(x, y, 10, '#a8763e'); k.circs(x, y, 6, '#7d5638', 2); k.circ(x, y, 2, '#7d5638');
  }
  if (!A('lantern')) { k.rr(398, 388, 18, 26, 4, '#43302a'); k.circ(407, 401, 7, '#ffe9a8'); k.glow(407, 401, 40, 'rgba(255,220,140,0.5)'); }
  else { k.rr(398, 388, 18, 26, 4, '#43302a'); k.circ(407, 401, 7, '#5a6a86'); }
  // snowman (scarf recolours, carrot grows)
  k.circ(118, 452, 34, '#f4f8fd'); k.circ(118, 402, 24, '#f4f8fd'); k.circ(118, 364, 17, '#f4f8fd');
  k.circ(112, 360, 2.8, '#22303a'); k.circ(124, 360, 2.8, '#22303a');
  k.poly([[118, 363], [118 + (A('carrot') ? 38 : 17), 368], [118, 371]], '#e87a2f');
  for (let i = 0; i < 3; i++) k.circ(118, 392 + i * 13, 3, '#22303a');
  const scarf = A('scarf') ? '#58a05c' : '#d94f4f';
  k.rr(98, 374, 40, 11, 5, scarf); k.rr(126, 382, 12, 30, 5, scarf);
  k.line(96, 402, 58, 372, '#7d5638', 5); k.line(140, 402, 176, 376, '#7d5638', 5);
  k.line(58, 372, 46, 360, '#7d5638', 4); k.line(176, 376, 188, 364, '#7d5638', 4);
  // sled (recolours) + footprints
  const sled = A('sled') ? '#4d7dc0' : '#c0504d';
  k.rr(452, 478, 84, 10, 5, sled);
  for (let i = 0; i < 4; i++) k.rect(460 + i * 20, 462, 7, 18, sled);
  k.line(452, 492, 544, 492, '#8a6a4a', 5);
  c.strokeStyle = '#8a6a4a'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(544, 492); c.quadraticCurveTo(562, 490, 560, 474); c.stroke();
  for (let i = 0; i < 6; i++)
    k.ell(316 + (i % 2) * 16 - i * 4, 452 + i * 11, 6, 9, 'rgba(150,175,210,0.65)', 0.2);
  // falling snow
  for (let i = 0; i < 46; i++) k.circ(R() * PW, R() * PH, 2.2, 'rgba(255,255,255,0.75)');
}

// ------------------------------------------------------------------ bakery
function paintBakery(c, alt) {
  const k = kit(c), A = (id) => alt.has(id), R = rng(53);
  k.grad(0, 0, PW, 340, [[0, '#f7c98b'], [0.6, '#f9dcb0'], [1, '#fdeed3']]);
  k.glow(70, 66, 80, 'rgba(255,236,190,0.55)'); k.circ(70, 66, 30, '#fff0bc');
  const cloud = (x, y, s) => {
    k.ell(x, y, 44 * s, 14 * s, 'rgba(255,250,240,0.9)');
    k.ell(x - 28 * s, y + 5 * s, 28 * s, 10 * s, 'rgba(255,250,240,0.9)');
    k.ell(x + 30 * s, y + 4 * s, 30 * s, 11 * s, 'rgba(255,250,240,0.9)');
  };
  cloud(300, 58, 0.9); cloud(510, 92, 0.7);
  if (!A('cloud')) cloud(150, 118, 0.55);
  const gull = (x, y, s) => {
    c.strokeStyle = '#8a6a52'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 12 * s, y); c.quadraticCurveTo(x - 4 * s, y - 8 * s, x, y);
    c.quadraticCurveTo(x + 4 * s, y - 8 * s, x + 12 * s, y); c.stroke();
  };
  gull(420, 140, 1); if (!A('bird')) gull(472, 116, 1.0);
  // side buildings
  k.rect(0, 190, 118, 250, '#d9a08a'); k.poly([[-6, 192], [59, 140], [124, 192]], '#a85a4a');
  k.rect(486, 176, 118, 264, '#a8b8c8'); k.poly([[480, 178], [545, 126], [610, 178]], '#5a6e86');
  const win = (x, y, lit, flower) => {
    k.rr(x, y, 34, 46, 4, lit ? '#ffe9b0' : '#7a94a8');
    k.line(x + 17, y, x + 17, y + 46, 'rgba(90,70,55,0.7)', 3);
    k.line(x, y + 23, x + 34, y + 23, 'rgba(90,70,55,0.7)', 3);
    k.rrs(x, y, 34, 46, 4, '#8a6a52', 4);
    if (flower) {
      k.rr(x - 3, y + 46, 40, 12, 3, '#a8502f');
      for (let i = 0; i < 4; i++) { k.circ(x + 5 + i * 9, y + 44, 5, i % 2 ? '#e86a92' : '#ffd166'); }
    }
  };
  win(24, 226, true, true); win(24, 316, false, false);
  win(522, 214, false, !A('windowbox')); win(522, 308, true, true);
  // bakery building centre
  k.rect(128, 168, 348, 272, '#f3e2c2');
  k.poly([[116, 172], [302, 96], [488, 172]], '#b85c38');
  k.poly([[116, 172], [302, 96], [488, 172], [470, 172], [302, 112], [134, 172]], '#c96a42');
  for (let i = 0; i < 9; i++) k.line(150 + i * 38, 158 - Math.abs(i - 4) * -8, 150 + i * 38, 170, 'rgba(120,55,30,0.35)', 3);
  k.rect(398, 104, 26, 44, '#a85a4a'); k.rect(394, 96, 34, 10, '#8a4638');
  if (!A('smoke')) { k.circ(411, 80, 10, 'rgba(255,252,246,0.9)'); k.circ(424, 62, 13, 'rgba(255,252,246,0.75)'); k.circ(442, 46, 16, 'rgba(255,252,246,0.55)'); }
  // round attic window
  k.circ(302, 150, 22, '#ffe9b0'); k.circs(302, 150, 22, '#8a6a52', 5);
  k.line(280, 150, 324, 150, '#8a6a52', 3); k.line(302, 128, 302, 172, '#8a6a52', 3);
  // sign board (croissant <-> pretzel-ish swirl)
  k.rr(188, 196, 228, 52, 10, '#7a3b2e'); k.rrs(188, 196, 228, 52, 10, '#ffd98a', 3);
  k.text('EMBER BAKERY', 330, 222, `bold 17px ${SERIF}`, '#ffe9b0');
  if (!A('sign')) {
    k.ell(218, 222, 15, 10, '#e8a35c', -0.4);
    k.ell(207, 229, 8, 5, '#d98f45', -0.9); k.ell(229, 215, 8, 5, '#d98f45', 0.2);
    k.line(211, 215, 218, 228, '#b87333', 2.5); k.line(222, 213, 226, 226, '#b87333', 2.5);
  } else {
    k.circs(218, 222, 12, '#e8a35c', 7); k.circ(218, 222, 3.5, '#fff3d8');
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; k.circ(218 + Math.cos(a) * 12, 222 + Math.sin(a) * 12, 2, '#fff3d8'); }
  }
  // awning (stripe colour changes)
  const awnA = A('awning') ? '#4da8a0' : '#d94f70';
  k.rect(146, 262, 312, 10, '#8a5a42');
  for (let i = 0; i < 8; i++) {
    const x = 150 + i * 38;
    k.poly([[x, 270], [x + 38, 270], [x + 34, 302], [x + 4, 302]], i % 2 ? '#fff8e6' : awnA);
    k.ell(x + 19, 302, 17, 8, i % 2 ? '#fff8e6' : awnA);
    k.line(x + 4, 302, x, 270, 'rgba(140,90,60,0.35)', 2);
  }
  // shop window with bread + cake (loaf vanishes, cake tiers change)
  k.rr(158, 316, 196, 104, 6, '#ffe4b8'); k.rrs(158, 316, 196, 104, 6, '#8a6a52', 5);
  k.line(158, 368, 354, 368, '#8a6a52', 4);
  const loaf = (x, y, s) => {
    k.ell(x, y, 22 * s, 13 * s, '#e0a458');
    k.line(x - 10 * s, y - 7 * s, x - 4 * s, y - 1 * s, '#b87333', 2.5);
    k.line(x, y - 9 * s, x + 6 * s, y - 3 * s, '#b87333', 2.5);
  };
  loaf(196, 352, 1); loaf(252, 352, 1.1);
  if (!A('loaf')) loaf(312, 352, 0.95);
  const tiers = A('cake') ? 2 : 3;
  const cakeCols = ['#f6c9d4', '#fff3d8', '#e86a92'];
  for (let i = 0; i < tiers; i++)
    k.rr(196 - (44 - i * 11), 416 - (i + 1) * 13, (44 - i * 11) * 2, 13, 4, cakeCols[i]);
  k.circ(196, 416 - tiers * 13 - 5, 6, '#d94f4f'); k.line(196, 416 - tiers * 13 - 10, 200, 416 - tiers * 13 - 15, '#35704f', 2.5);
  // jars + pretzels on lower shelf
  for (let i = 0; i < 3; i++) {
    const x = 272 + i * 30;
    k.rr(x, 384, 22, 32, 5, 'rgba(210,230,240,0.65)');
    k.ell(x + 11, 404, 8, 10, ['#e86a92', '#ffd166', '#6ec1a7'][i]);
    k.rr(x + 2, 378, 18, 8, 3, '#8a5a3b');
  }
  // door (colour changes) with wreath
  k.rr(384, 316, 66, 124, 8, A('door') ? '#4d7dc0' : '#35704f');
  k.rr(396, 330, 42, 44, 5, '#ffe9b0'); k.circ(440, 392, 4.5, '#ffd166');
  k.circs(417, 352, 12, '#4c9a55', 6); k.circ(409, 343, 3.2, '#d94f4f'); k.circ(425, 343, 3.2, '#d94f4f');
  // street
  k.rect(0, 440, PW, 80, '#cbb49a'); k.rect(0, 440, PW, 10, '#e0cbb0');
  for (let i = 0; i < 8; i++) k.line(i * 80, 452, i * 80 - 18, 520, 'rgba(140,110,80,0.4)', 3);
  // lamp post (lit toggles), crates, bicycle-ish cart, cat (patch)
  k.line(84, 452, 84, 330, '#43304a', 6); k.line(84, 330, 108, 322, '#43304a', 5);
  if (!A('lamp')) { k.circ(112, 330, 11, '#ffe9a8'); k.glow(112, 330, 34, 'rgba(255,232,170,0.45)'); }
  else k.circ(112, 330, 11, '#9aa4ae');
  k.circs(112, 330, 11, '#43304a', 3);
  k.rr(486, 404, 46, 38, 3, '#a8763e'); k.line(486, 404, 532, 442, '#7d5638', 3); k.line(532, 404, 486, 442, '#7d5638', 3);
  k.rr(496, 368, 38, 36, 3, '#b8894a'); k.line(496, 368, 534, 404, '#7d5638', 3); k.line(534, 368, 496, 404, '#7d5638', 3);
  loaf(515, 362, 0.9);
  // cat sitting by the door
  k.ell(470, 468, 20, 24, '#5a5a6e'); k.circ(470, 438, 15, '#5a5a6e');
  k.poly([[458, 430], [460, 416], [468, 428]], '#5a5a6e');
  k.poly([[472, 428], [480, 416], [482, 430]], '#5a5a6e');
  if (A('cat')) k.ell(476, 462, 10, 14, '#f6ead2');
  k.circ(465, 438, 2.4, '#ffd166'); k.circ(475, 438, 2.4, '#ffd166');
  c.strokeStyle = '#5a5a6e'; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(488, 486); c.quadraticCurveTo(512, 488, 508, 464); c.stroke();
  // bunting strung between the rooftops (one flag recolours)
  c.strokeStyle = 'rgba(120,80,55,0.7)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(59, 142); c.quadraticCurveTo(302, 196, 545, 128); c.stroke();
  const fc = ['#e86a92', '#ffd166', '#6ec1a7', '#7aa5e8'];
  for (let i = 0; i < 10; i++) {
    const t = i / 9, x = 84 + t * 420, y = 150 + Math.sin(t * Math.PI) * 22 - t * 12;
    k.poly([[x, y], [x + 22, y + 2], [x + 11, y + 24]], A('flag') && i === 5 ? '#e84f4f' : fc[i % 4]);
  }
  for (let i = 0; i < 20; i++) k.circ(R() * PW, 452 + R() * 60, 2, 'rgba(140,110,80,0.35)');
}

// ------------------------------------------------------------- observatory
function paintObservatory(c, alt) {
  const k = kit(c), A = (id) => alt.has(id), R = rng(67);
  k.grad(0, 0, PW, PH, [[0, '#1c1a3d'], [0.65, '#2c2852'], [1, '#3a3266']]);
  // great arched window onto space
  k.rr(150, 36, 304, 300, 140, '#141230');
  c.save(); c.beginPath(); c.roundRect(150, 36, 304, 300, 140); c.clip();
  k.grad(150, 36, 304, 300, [[0, '#0d1030'], [1, '#2c3a72']]);
  for (let i = 0; i < 90; i++) k.circ(156 + R() * 292, 42 + R() * 288, R() < 0.1 ? 2.4 : 1.3, '#fff6d8');
  // constellation (one star vanishes)
  const cons = [[206, 96], [244, 130], [286, 112], [322, 152], [366, 132], [398, 176]];
  for (let i = 0; i < cons.length - 1; i++)
    k.line(cons[i][0], cons[i][1], cons[i + 1][0], cons[i + 1][1], 'rgba(170,200,255,0.55)', 2);
  cons.forEach(([x, y], i) => { if (!(A('star') && i === 3)) k.star(x, y, 9.5, '#ffe9a8'); });
  // ringed planet (ring vanishes) + small moon (phase) + comet (appears)
  k.circ(384, 262, 30, '#e8a35c');
  k.ell(374, 250, 18, 8, 'rgba(200,110,60,0.6)', -0.3); k.ell(392, 276, 16, 7, 'rgba(200,110,60,0.5)', -0.3);
  if (!A('ring')) {
    c.strokeStyle = '#f2d8a8'; c.lineWidth = 7;
    c.beginPath(); c.ellipse(384, 262, 56, 16, -0.28, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(200,160,100,0.7)'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(384, 262, 68, 20, -0.28, 0, Math.PI * 2); c.stroke();
  }
  if (!A('moon')) { k.circ(214, 240, 20, '#f6e3ae'); k.circ(202, 232, 17, '#1c2752'); }
  else k.circ(214, 240, 20, '#f6e3ae');
  if (A('comet')) {
    k.circ(258, 196, 7, '#dff2ff'); k.glow(258, 196, 30, 'rgba(170,220,255,0.6)');
    k.poly([[252, 190], [196, 150], [210, 142], [262, 186]], 'rgba(170,220,255,0.45)');
    k.poly([[254, 202], [206, 176], [216, 168], [264, 196]], 'rgba(170,220,255,0.3)');
  }
  k.poly([[150, 336], [230, 292], [320, 322], [400, 288], [454, 336]], '#141c3d');
  c.restore();
  c.strokeStyle = '#6e5a3b'; c.lineWidth = 9;
  c.beginPath(); c.roundRect(150, 36, 304, 300, 140); c.stroke();
  k.line(302, 40, 302, 336, 'rgba(110,90,59,0.8)', 5);
  // bookshelves both sides (a book recolours)
  const shelf = (x, seedOff) => {
    const RR = rng(seedOff);
    k.rr(x, 120, 104, 300, 5, '#4a3428');
    const cols = ['#c0504d', '#4d7dc0', '#58a05c', '#d9a441', '#8a5fb0', '#4da8a0'];
    for (let s = 0; s < 4; s++) {
      const y = 196 + s * 74;
      k.rect(x + 6, y, 92, 8, '#6b4a33');
      let bx = x + 12;
      while (bx < x + 84) {
        const w = 11 + RR() * 8, h = 40 + RR() * 16;
        let col = cols[Math.floor(RR() * cols.length)];
        if (A('book') && x < 100 && s === 1 && bx > x + 40 && bx < x + 62) col = '#f2e3c6';
        k.rr(bx, y - h, w, h, 2, col);
        k.rect(bx + 2, y - h + 6, w - 4, 3, 'rgba(255,255,255,0.35)');
        bx += w + 3;
      }
    }
  };
  shelf(24, 71); shelf(476, 83);
  // globe on stand (continent shape changes)
  k.line(84, 470, 84, 428, '#6e5a3b', 6); k.ell(84, 474, 30, 7, '#6e5a3b');
  k.circ(84, 396, 34, '#4d7dc0');
  if (!A('globe')) {
    k.ell(70, 384, 15, 10, '#58a05c', -0.4); k.ell(98, 406, 12, 9, '#58a05c', 0.4);
    k.ell(78, 414, 9, 6, '#6fae60', 0.2);
  } else {
    k.ell(92, 382, 14, 10, '#58a05c', 0.4); k.ell(64, 408, 12, 9, '#58a05c', -0.4);
  }
  c.strokeStyle = '#c9a86a'; c.lineWidth = 4;
  c.beginPath(); c.ellipse(84, 396, 40, 40, 0.5, 0.4, 2.4); c.stroke();
  // telescope (band recolours)
  k.line(330, 470, 292, 392, '#6e5a3b', 7); k.line(330, 470, 368, 392, '#6e5a3b', 7);
  k.line(330, 470, 330, 400, '#6e5a3b', 7); k.circ(330, 392, 11, '#8a6a42');
  c.save(); c.translate(330, 384); c.rotate(-0.62);
  k.rr(-24, -17, 150, 34, 15, '#b8894a');
  k.rr(96, -20, 34, 40, 8, A('telescope') ? '#d94f70' : '#4da8a0');
  k.rr(-44, -10, 22, 20, 6, '#8a6a42'); k.circ(130, 0, 13, '#bfe3f2');
  k.rect(18, -17, 10, 34, '#8a6a42'); k.rect(58, -17, 10, 34, '#8a6a42');
  c.restore();
  // desk with chart (moon phase on chart), candle (flame count), astrolabe
  k.rr(420, 448, 150, 14, 4, '#6b4a33'); k.rect(434, 462, 12, 44, '#4a3428'); k.rect(544, 462, 12, 44, '#4a3428');
  k.rr(438, 404, 84, 46, 3, '#f6ead2');
  k.circs(480, 427, 17, '#8a6a52', 2.5); k.circs(480, 427, 10, '#b89a72', 2);
  if (!A('chart')) { k.circ(480, 427, 8.5, '#d9a441'); k.circ(475, 423, 7, '#f6ead2'); }
  else k.circ(480, 427, 8.5, '#d9a441');
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; k.circ(480 + Math.cos(a) * 17, 427 + Math.sin(a) * 17, 2, '#8a6a52'); }
  const flames = A('candle') ? 1 : 3;
  for (let i = 0; i < 3; i++) {
    const x = 538 + i * 14, h = 26 + (i === 1 ? 12 : 0);
    k.rr(x, 448 - h, 10, h, 3, '#f3e5cf');
    if (i < flames) { k.ell(x + 5, 448 - h - 7, 4.5, 8, '#ffb340'); k.glow(x + 5, 448 - h - 7, 26, 'rgba(255,180,80,0.4)'); }
  }
  // rug with star pattern (a star vanishes) + sleeping cat silhouette
  k.ell(282, 486, 190, 30, '#4a3266'); k.ell(282, 486, 156, 22, '#5a3f7d');
  const rugStars = [[170, 482], [240, 492], [320, 480], [392, 490]];
  rugStars.forEach(([x, y], i) => { if (!(A('rug') && i === 2)) k.star(x, y, 11, '#ffd98a'); });
  k.ell(150, 484, 34, 15, '#2c2444'); k.circ(122, 476, 14, '#2c2444');
  k.poly([[112, 466], [114, 454], [121, 464]], '#2c2444');
  k.poly([[124, 464], [131, 453], [133, 466]], '#2c2444');
  c.strokeStyle = '#2c2444'; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(182, 490); c.quadraticCurveTo(206, 492, 204, 472); c.stroke();
  // hanging lanterns (one darkens)
  const lantern = (x, y, lit) => {
    k.line(x, 0, x, y - 16, 'rgba(220,200,160,0.6)', 2.5);
    k.rr(x - 13, y - 16, 26, 34, 8, '#6e5a3b');
    k.circ(x, y + 1, 9, lit ? '#ffe9a8' : '#4a4466');
    if (lit) k.glow(x, y + 1, 40, 'rgba(255,225,150,0.45)');
  };
  lantern(84, 66, true); lantern(520, 66, !A('lantern'));
}

// ------------------------------------------------------------- scene table
// diffs: centre + hit radius in panel px, ordered roughly easy -> sneaky.
export const SCENES = [
  {
    id: 'workshop', name: 'The Ember Workshop', sub: 'Lamplight, books and one sleepy cat',
    accent: '#e88a5a', paint: paintWorkshop,
    diffs: [
      { id: 'lamp', x: 150, y: 282, r: 44, label: 'The lamp shade changed colour' },
      { id: 'clock', x: 508, y: 108, r: 44, label: 'The clock shows a different time' },
      { id: 'moon', x: 158, y: 92, r: 34, label: 'The crescent moon became full' },
      { id: 'picture', x: 304, y: 100, r: 36, label: 'The picture swapped its sun for a heart' },
      { id: 'jar', x: 528, y: 290, r: 32, label: 'A jar vanished from the shelf' },
      { id: 'cat', x: 462, y: 462, r: 46, label: 'The cat grew a cream patch' },
      { id: 'flower', x: 88, y: 200, r: 30, label: 'The sill plant lost its flower' },
      { id: 'flag', x: 400, y: 72, r: 34, label: 'One bunting flag changed colour' },
      { id: 'mug', x: 345, y: 341, r: 30, label: 'The mug lost its stripes' },
      { id: 'scissors', x: 506, y: 337, r: 32, label: 'The scissors vanished' },
      { id: 'book', x: 400, y: 218, r: 34, label: 'One book turned cream' },
    ],
  },
  {
    id: 'harbor', name: 'Harbor at Dusk', sub: 'Sails, gulls and the last of the sun',
    accent: '#f2a65a', paint: paintHarbor,
    diffs: [
      { id: 'sail', x: 280, y: 315, r: 40, label: 'The sail stripe changed colour' },
      { id: 'lighthouse', x: 82, y: 212, r: 44, label: 'The lighthouse stripes turned blue' },
      { id: 'beam', x: 196, y: 122, r: 52, label: 'The lighthouse beam switched off' },
      { id: 'flag', x: 270, y: 242, r: 30, label: 'The boat flag changed colour' },
      { id: 'buoy', x: 133, y: 456, r: 34, label: 'The buoy turned green' },
      { id: 'lantern', x: 466, y: 362, r: 30, label: 'The small boat lantern went out' },
      { id: 'window', x: 562, y: 276, r: 30, label: 'A harbor window went dark' },
      { id: 'gull', x: 442, y: 196, r: 32, label: 'A gull flew away' },
      { id: 'fish', x: 366, y: 452, r: 40, label: 'A fish leapt from the water' },
      { id: 'barrel', x: 557, y: 467, r: 36, label: 'A barrel vanished from the pier' },
      { id: 'cloud', x: 168, y: 168, r: 44, label: 'A pink cloud drifted off' },
    ],
  },
  {
    id: 'greenhouse', name: 'The Glass Greenhouse', sub: 'Tulips, a butterfly and morning sun',
    accent: '#63a857', paint: paintGreenhouse,
    diffs: [
      { id: 'tulip', x: 302, y: 338, r: 36, label: 'The middle tulip turned violet' },
      { id: 'can', x: 480, y: 432, r: 48, label: 'The watering can turned pink' },
      { id: 'hanging', x: 302, y: 96, r: 44, label: 'The hanging flowers turned blue' },
      { id: 'butterfly', x: 404, y: 210, r: 40, label: 'The butterfly fluttered away' },
      { id: 'bird', x: 200, y: 234, r: 40, label: 'The bird changed colour' },
      { id: 'leaf', x: 52, y: 362, r: 40, label: 'A monstera leaf vanished' },
      { id: 'pot', x: 302, y: 376, r: 32, label: 'A pot lost its white stripe' },
      { id: 'stone', x: 340, y: 494, r: 36, label: 'A path stone shrank' },
      { id: 'snail', x: 448, y: 480, r: 36, label: 'A snail arrived on the stone' },
    ],
  },
  {
    id: 'cabin', name: 'Snowfall Cabin', sub: 'Woodsmoke, a snowman and deep snow',
    accent: '#7aa5e8', paint: paintCabin,
    diffs: [
      { id: 'scarf', x: 118, y: 392, r: 42, label: "The snowman's scarf turned green" },
      { id: 'moon', x: 84, y: 78, r: 40, label: 'The crescent moon became full' },
      { id: 'smoke', x: 392, y: 176, r: 48, label: 'The chimney smoke thinned' },
      { id: 'owl', x: 530, y: 296, r: 40, label: 'The owl left its branch' },
      { id: 'curtain', x: 239, y: 353, r: 40, label: 'The curtains opened' },
      { id: 'wreath', x: 306, y: 392, r: 32, label: 'The wreath bow turned blue' },
      { id: 'lantern', x: 407, y: 401, r: 30, label: 'The door lantern went out' },
      { id: 'sled', x: 494, y: 476, r: 46, label: 'The sled turned blue' },
      { id: 'carrot', x: 140, y: 366, r: 32, label: "The snowman's carrot grew" },
      { id: 'treestar', x: 548, y: 296, r: 36, label: 'A star appeared on the pine' },
    ],
  },
  {
    id: 'bakery', name: 'Ember Bakery Street', sub: 'Warm bread and morning bunting',
    accent: '#e86a92', paint: paintBakery,
    diffs: [
      { id: 'awning', x: 302, y: 286, r: 52, label: 'The awning stripes turned teal' },
      { id: 'sign', x: 218, y: 222, r: 36, label: 'The sign swapped croissant for donut' },
      { id: 'door', x: 417, y: 378, r: 46, label: 'The bakery door turned blue' },
      { id: 'cake', x: 196, y: 388, r: 44, label: 'The cake lost a tier' },
      { id: 'loaf', x: 312, y: 352, r: 36, label: 'A loaf vanished from the window' },
      { id: 'lamp', x: 112, y: 330, r: 34, label: 'The street lamp went out' },
      { id: 'smoke', x: 424, y: 62, r: 40, label: 'The chimney smoke stopped' },
      { id: 'cat', x: 472, y: 460, r: 40, label: 'The cat grew a cream patch' },
      { id: 'flag', x: 328, y: 176, r: 34, label: 'One bunting flag turned red' },
      { id: 'windowbox', x: 539, y: 266, r: 36, label: 'A window box lost its flowers' },
      { id: 'bird', x: 472, y: 116, r: 32, label: 'A bird flew away' },
      { id: 'cloud', x: 150, y: 118, r: 44, label: 'A cloud drifted off' },
    ],
  },
  {
    id: 'observatory', name: 'The Night Observatory', sub: 'Telescope, charts and a ringed planet',
    accent: '#b388e8', paint: paintObservatory,
    diffs: [
      { id: 'ring', x: 384, y: 262, r: 56, label: "The planet lost its rings" },
      { id: 'telescope', x: 420, y: 330, r: 48, label: 'The telescope band turned pink' },
      { id: 'moon', x: 214, y: 240, r: 36, label: 'The crescent moon became full' },
      { id: 'star', x: 322, y: 152, r: 36, label: 'A constellation star went out' },
      { id: 'comet', x: 246, y: 180, r: 48, label: 'A comet streaked past' },
      { id: 'globe', x: 84, y: 396, r: 44, label: 'The globe continents moved' },
      { id: 'candle', x: 552, y: 420, r: 38, label: 'Two candles blew out' },
      { id: 'chart', x: 480, y: 427, r: 34, label: 'The chart moon became full' },
      { id: 'lantern', x: 520, y: 66, r: 36, label: 'A hanging lantern went dark' },
      { id: 'rug', x: 320, y: 480, r: 34, label: 'A rug star vanished' },
      { id: 'book', x: 76, y: 246, r: 38, label: 'One book turned cream' },
    ],
  },
];

// Paint one panel. `altered` is the Set of diff ids active in this panel
// (empty for the original). Caller has translated to the panel origin.
export function paintScene(ctx, scene, altered) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(0, 0, PW, PH, 14); ctx.clip();
  scene.paint(ctx, altered || new Set());
  ctx.restore();
}
