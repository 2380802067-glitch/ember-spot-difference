// render.js — draws the whole 1280x720 frame: header HUD with the found /
// remaining counter, the two scene panels with markers, footer controls,
// and the menu / win / pause / time-up overlays. Pure canvas, no DOM, so
// screenshots render the exact same code the browser runs.

import { SCENES, PW, PH, paintScene } from './scenes.js';
import { DIFFICULTIES, remaining, alteredSet, fmtTime } from './state.js';

export const W = 1280, H = 720;
export const PANEL_Y = 96;
export const PANEL_X = [24, 652];
const SERIF = "Georgia,'DejaVu Serif',serif";
const SANS = "'Segoe UI','DejaVu Sans',sans-serif";
const INK = '#f6ead2', DIM = '#c9b8a8', GOLD = '#ffd166', ROSE = '#e86a92', MINT = '#6ec1a7';

function rr(c, x, y, w, h, r, col) {
  c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function rrs(c, x, y, w, h, r, col, lw = 2) {
  c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke();
}
function text(c, str, x, y, font, col, align = 'center') {
  c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
function star(c, x, y, r, col) {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
}

function backdrop(c) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241a33'); g.addColorStop(0.6, '#2e213f'); g.addColorStop(1, '#1d1529');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,220,180,0.07)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    c.beginPath(); c.arc(x, y, 1.6, 0, Math.PI * 2); c.fill();
  }
}

// ------------------------------------------------------------ hit regions
export function footerButtons() {
  return [
    { id: 'hint', x: 24, y: 640, w: 168, h: 52 },
    { id: 'zoom', x: 204, y: 640, w: 190, h: 52 },
    { id: 'pause', x: 886, y: 640, w: 150, h: 52 },
    { id: 'menu', x: 1048, y: 640, w: 208, h: 52 },
  ];
}
export function difficultyPills() {
  return DIFFICULTIES.map((d, i) => ({ id: i, x: 340 + i * 208, y: 118, w: 192, h: 46 }));
}
export function sceneCards() {
  return SCENES.map((s, i) => ({
    id: i, x: 36 + (i % 3) * 416, y: 182 + Math.floor(i / 3) * 248, w: 392, h: 232,
  }));
}
export function overlayButtons(g) {
  if (g.screen === 'win' || g.screen === 'timeup')
    return [
      { id: 'next', x: 420, y: 540, w: 200, h: 56 },
      { id: 'replay', x: 636, y: 540, w: 200, h: 56 },
      { id: 'menu', x: 540, y: 610, w: 200, h: 48 },
    ];
  if (g.paused)
    return [
      { id: 'resume', x: 440, y: 420, w: 190, h: 56 },
      { id: 'menu', x: 650, y: 420, w: 190, h: 56 },
    ];
  return [];
}

function button(c, b, label, sub, accent, disabled = false) {
  rr(c, b.x, b.y, b.w, b.h, 12, disabled ? 'rgba(90,75,95,0.5)' : 'rgba(58,42,78,0.92)');
  rrs(c, b.x, b.y, b.w, b.h, 12, disabled ? 'rgba(180,160,170,0.35)' : accent, 2.5);
  text(c, label, b.x + b.w / 2, b.y + (sub ? b.h / 2 - 10 : b.h / 2 + 1),
    `bold 21px ${SANS}`, disabled ? DIM : INK);
  if (sub) text(c, sub, b.x + b.w / 2, b.y + b.h / 2 + 15, `15px ${SANS}`, DIM);
}

// ------------------------------------------------------------------- play
function drawHeader(c, g, now) {
  const scene = SCENES[g.sceneIndex];
  text(c, 'Ember Atelier', 28, 34, `bold 34px ${SERIF}`, INK, 'left');
  text(c, `${scene.name} · ${DIFFICULTIES[g.difficulty].name}`, 30, 66, `17px ${SANS}`, DIM, 'left');
  // the counter the whole game turns on, big and centred
  const left = remaining(g);
  rr(c, 408, 14, 464, 62, 16, 'rgba(20,14,32,0.75)');
  rrs(c, 408, 14, 464, 62, 16, scene.accent, 2.5);
  const a = `${g.found.size} of ${g.active.length} found`, b = `${left} remaining`;
  c.font = `bold 30px ${SANS}`;
  const wa = c.measureText(a).width, wb = c.measureText(b).width, gap = 34;
  const x0 = 640 - (wa + gap + wb) / 2;
  text(c, a, x0, 46, `bold 30px ${SANS}`, INK, 'left');
  text(c, '·', x0 + wa + gap / 2, 46, `bold 30px ${SANS}`, DIM);
  text(c, b, x0 + wa + gap, 46, `bold 30px ${SANS}`, left <= 2 ? GOLD : ROSE, 'left');
  // timer + score right
  const urgent = g.timeLeft <= 30 && g.screen === 'play';
  const pulse = urgent && Math.floor(now / 400) % 2 === 0;
  text(c, fmtTime(g.timeLeft), 1064, 36, `bold 36px ${SANS}`, pulse ? '#ff7a7a' : INK);
  text(c, `Score ${g.score}`, 1188, 36, `bold 24px ${SANS}`, GOLD);
  text(c, g.combo > 1 ? `Combo x${g.combo}` : 'time · score', 1136, 66, `15px ${SANS}`, g.combo > 1 ? MINT : DIM);
  // timer bar
  const frac = Math.max(0, g.timeLeft / g.timeTotal);
  rr(c, 24, 84, W - 48, 7, 3, 'rgba(255,255,255,0.14)');
  rr(c, 24, 84, (W - 48) * frac, 7, 3, urgent ? '#ff7a7a' : MINT);
}

function drawMarker(c, x, y, r, now, foundAt) {
  const age = Math.min(1, (now - foundAt) / 380);
  const pop = 1 + Math.sin(age * Math.PI) * 0.45;
  const rad = Math.max(24, r * 0.82) * pop;
  c.strokeStyle = 'rgba(20,14,32,0.85)'; c.lineWidth = 7;
  c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = GOLD; c.lineWidth = 4.5;
  c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.stroke();
  // check badge at upper right of the ring
  const bx = x + rad * 0.72, by = y - rad * 0.72;
  c.fillStyle = MINT; c.beginPath(); c.arc(bx, by, 13, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#17352a'; c.lineWidth = 3.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(bx - 6, by); c.lineTo(bx - 1.5, by + 5); c.lineTo(bx + 6.5, by - 5); c.stroke();
}

function drawPanel(c, g, panel, now) {
  const scene = SCENES[g.sceneIndex];
  const x0 = PANEL_X[panel];
  c.save();
  c.translate(x0, PANEL_Y);
  c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
  rr(c, 0, 0, PW, PH, 14, '#000');
  c.shadowBlur = 0; c.shadowOffsetY = 0;
  paintScene(c, scene, panel === 1 ? alteredSet(g) : new Set());
  rrs(c, 1, 1, PW - 2, PH - 2, 14, scene.accent, 3);
  // hint pulse on both panels
  if (g.hintId && now < g.hintUntil && g.screen === 'play') {
    const d = g.active.find((a) => a.id === g.hintId);
    if (d) {
      const ph = (now % 900) / 900;
      c.strokeStyle = `rgba(110,225,200,${0.95 - ph * 0.7})`; c.lineWidth = 5;
      c.beginPath(); c.arc(d.x, d.y, 26 + ph * 46, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = 'rgba(110,225,200,0.9)'; c.lineWidth = 3.5;
      c.beginPath(); c.arc(d.x, d.y, 24, 0, Math.PI * 2); c.stroke();
    }
  }
  for (const d of g.active)
    if (g.found.has(d.id)) drawMarker(c, d.x, d.y, d.r, now, g.foundAt[d.id] ?? now - 1000);
  // time-up reveal: dashed rose rings on what was missed
  if (g.screen === 'timeup')
    for (const d of g.active) if (!g.found.has(d.id)) {
      c.strokeStyle = ROSE; c.lineWidth = 4; c.setLineDash([9, 7]);
      c.beginPath(); c.arc(d.x, d.y, Math.max(24, d.r * 0.82), 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
    }
  if (g.wrongAt && g.wrongAt.panel === panel && now < g.wrongAt.until) {
    const { x, y } = g.wrongAt;
    c.strokeStyle = '#ff6a6a'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 15, y - 15); c.lineTo(x + 15, y + 15);
    c.moveTo(x + 15, y - 15); c.lineTo(x - 15, y + 15);
    c.stroke();
  }
  if (g.cursor.visible && g.cursor.panel === panel && g.screen === 'play' && !g.paused) {
    const { x, y } = g.cursor;
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2); c.stroke();
    c.beginPath();
    c.moveTo(x - 30, y); c.lineTo(x - 10, y); c.moveTo(x + 10, y); c.lineTo(x + 30, y);
    c.moveTo(x, y - 30); c.lineTo(x, y - 10); c.moveTo(x, y + 10); c.lineTo(x, y + 30);
    c.stroke();
    c.fillStyle = GOLD; c.beginPath(); c.arc(x, y, 3.5, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  // panel label chip
  const label = panel === 0 ? 'ORIGINAL' : 'ALTERED — spot the changes';
  c.font = `bold 15px ${SANS}`;
  const w = c.measureText(label).width + 28;
  rr(c, x0 + 14, PANEL_Y + 12, w, 30, 15, 'rgba(20,14,32,0.78)');
  text(c, label, x0 + 14 + w / 2, PANEL_Y + 28, `bold 15px ${SANS}`, panel ? GOLD : INK);
}

function drawMagnifier(c, g) {
  if (!g.magnifier || g.mouse.panel < 0 || g.screen !== 'play') return;
  const scene = SCENES[g.sceneIndex];
  const { panel, x, y } = g.mouse;
  const cx = PANEL_X[panel] + x, cy = PANEL_Y + y, R = 104, zoom = 1.9;
  c.save();
  c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.clip();
  c.translate(cx, cy); c.scale(zoom, zoom); c.translate(-x, -y);
  paintScene(c, scene, panel === 1 ? alteredSet(g) : new Set());
  for (const d of g.active)
    if (g.found.has(d.id)) drawMarker(c, d.x, d.y, d.r, performance.now(), 0);
  c.restore();
  c.strokeStyle = GOLD; c.lineWidth = 5;
  c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#8a6a42'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx + R * 0.72, cy + R * 0.72); c.lineTo(cx + R * 1.12, cy + R * 1.12); c.stroke();
  rr(c, cx - 30, cy - R - 34, 60, 26, 13, 'rgba(20,14,32,0.85)');
  text(c, '1.9x', cx, cy - R - 20, `bold 16px ${SANS}`, GOLD);
}

function drawFooter(c, g, now) {
  const [hint, zoom, pause, menu] = footerButtons();
  button(c, hint, `Hint  (${g.hintsLeft})`, 'press H', MINT, g.hintsLeft <= 0);
  button(c, zoom, g.magnifier ? 'Magnifier ON' : 'Magnifier', 'press Z · move mouse', GOLD);
  button(c, pause, g.paused ? 'Resume' : 'Pause', 'press P', DIM);
  button(c, menu, 'Scenes', 'press Esc', DIM);
  // progress dots + mistakes, centre
  const n = g.active.length, startX = 640 - (n - 1) * 17;
  for (let i = 0; i < n; i++) {
    const found = i < g.found.size;
    c.fillStyle = found ? MINT : 'rgba(255,255,255,0.22)';
    c.beginPath(); c.arc(startX + i * 34, 656, 10, 0, Math.PI * 2); c.fill();
    if (found) {
      c.strokeStyle = '#17352a'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(startX + i * 34 - 5, 656); c.lineTo(startX + i * 34 - 1, 660);
      c.lineTo(startX + i * 34 + 5, 651); c.stroke();
    }
  }
  const msg = now < g.messageUntil ? g.message : 'Click either picture where they differ';
  text(c, msg, 640, 684, `17px ${SANS}`, now < g.messageUntil ? GOLD : DIM);
  text(c, g.mistakes ? `Mistakes ${g.mistakes}  (-10s each)` : 'No mistakes yet',
    640, 632, `15px ${SANS}`, g.mistakes ? '#ff9a9a' : DIM);
}

// ---------------------------------------------------------------- overlays
function overlayCard(c, title, accent) {
  c.fillStyle = 'rgba(16,10,26,0.66)'; c.fillRect(0, 0, W, H);
  rr(c, 340, 150, 600, 520, 22, 'rgba(36,26,51,0.97)');
  rrs(c, 340, 150, 600, 520, 22, accent, 3);
  text(c, title, 640, 212, `bold 46px ${SERIF}`, INK);
}

function drawWin(c, g) {
  const scene = SCENES[g.sceneIndex];
  overlayCard(c, 'Scene Complete!', GOLD);
  text(c, scene.name, 640, 258, `20px ${SANS}`, DIM);
  for (let i = 0; i < 3; i++)
    star(c, 560 + i * 80, 330, 34, i < (g.roundStars || 1) ? GOLD : 'rgba(255,255,255,0.18)');
  const rows = [
    [`${g.active.length} differences found`, ''],
    ['Time bonus', `+${g.timeBonus || 0}`],
    ['Mistakes', `${g.mistakes}`],
    ['Hints used', `${g.hintsUsed}`],
    ['Best combo', `x${g.bestCombo}`],
    ['Round score', `${g.score}`],
  ];
  rows.forEach(([a, b], i) => {
    const y = 392 + i * 26;
    text(c, a, 480, y, `${i === 5 ? 'bold ' : ''}19px ${SANS}`, i === 5 ? GOLD : INK, 'left');
    text(c, b, 800, y, `bold 19px ${SANS}`, i === 5 ? GOLD : MINT, 'right');
  });
  const [next, replay, menu] = overlayButtons(g);
  button(c, next, g.sceneIndex + 1 < SCENES.length ? 'Next Scene' : 'Play Again', 'Enter', MINT);
  button(c, replay, 'Replay', 'R', GOLD);
  button(c, menu, 'All Scenes', 'Esc', DIM);
}

function drawTimeup(c, g) {
  overlayCard(c, 'Time Up', ROSE);
  text(c, `You found ${g.found.size} of ${g.active.length} — the missed ones are ringed in pink.`,
    640, 268, `20px ${SANS}`, INK);
  text(c, 'Study them, then take another run at the scene.', 640, 300, `18px ${SANS}`, DIM);
  text(c, `Score ${g.score}`, 640, 356, `bold 34px ${SANS}`, GOLD);
  const missed = g.active.filter((d) => !g.found.has(d.id));
  missed.slice(0, 5).forEach((d, i) =>
    text(c, `•  ${d.label}`, 640, 404 + i * 27, `18px ${SANS}`, DIM));
  const [next, replay, menu] = overlayButtons(g);
  button(c, next, 'Try Again', 'Enter', MINT);
  button(c, replay, 'Same Scene', 'R', GOLD);
  button(c, menu, 'All Scenes', 'Esc', DIM);
}

function drawPaused(c, g) {
  c.fillStyle = 'rgba(16,10,26,0.72)'; c.fillRect(0, 0, W, H);
  text(c, 'Paused', 640, 300, `bold 56px ${SERIF}`, INK);
  text(c, `${remaining(g)} differences still hiding · ${fmtTime(g.timeLeft)} on the clock`,
    640, 352, `20px ${SANS}`, DIM);
  const [resume, menu] = overlayButtons(g);
  button(c, resume, 'Resume', 'P', MINT);
  button(c, menu, 'All Scenes', 'Esc', DIM);
}

// -------------------------------------------------------------------- menu
function drawMenu(c, g) {
  text(c, 'Ember Atelier', 640, 52, `bold 52px ${SERIF}`, INK);
  text(c, 'Spot the difference in six hand-painted scenes — click either picture to mark a change.',
    640, 92, `19px ${SANS}`, DIM);
  difficultyPills().forEach((p, i) => {
    const d = DIFFICULTIES[i], sel = g.difficulty === i;
    rr(c, p.x, p.y, p.w, p.h, 23, sel ? 'rgba(232,138,90,0.9)' : 'rgba(58,42,78,0.9)');
    rrs(c, p.x, p.y, p.w, p.h, 23, sel ? GOLD : 'rgba(201,184,168,0.5)', 2.5);
    text(c, `${d.name} · ${d.diffs}`, p.x + p.w / 2, p.y + 24, `bold 20px ${SANS}`, sel ? '#2c1a12' : INK);
  });
  sceneCards().forEach((card, i) => {
    const scene = SCENES[i];
    const locked = i >= g.unlocked;
    rr(c, card.x, card.y, card.w, card.h, 16, 'rgba(42,31,60,0.95)');
    rrs(c, card.x, card.y, card.w, card.h, 16, locked ? 'rgba(150,135,150,0.4)' : scene.accent, 2.5);
    // live miniature of the actual scene
    c.save();
    c.translate(card.x + 14, card.y + 30);
    c.scale(200 / PW, 172 / PH);
    paintScene(c, scene, new Set());
    c.restore();
    rrs(c, card.x + 14, card.y + 30, 200, 172, 10, 'rgba(0,0,0,0.35)', 2);
    const tx = card.x + 228;
    const short = [['Ember', 'Workshop'], ['Harbor', 'at Dusk'], ['Greenhouse', ''],
      ['Snowfall', 'Cabin'], ['Bakery', 'Street'], ['Observatory', '']][i];
    text(c, short[0], tx, card.y + 36, `bold 22px ${SERIF}`, INK, 'left');
    text(c, short[1], tx, card.y + 62, `bold 22px ${SERIF}`, INK, 'left');
    const words = scene.sub.split(' ');
    let line = '', ly = card.y + 92;
    for (const w of words) {
      if ((line + ' ' + w).length > 19) { text(c, line, tx, ly, `15px ${SANS}`, DIM, 'left'); ly += 21; line = w; }
      else line = line ? line + ' ' + w : w;
    }
    if (line) text(c, line, tx, ly, `15px ${SANS}`, DIM, 'left');
    const st = g.stars[scene.id] || 0;
    for (let s = 0; s < 3; s++)
      star(c, tx + 14 + s * 34, card.y + 168, 13, s < st ? GOLD : 'rgba(255,255,255,0.18)');
    text(c, locked ? 'Finish the scene before' : `${DIFFICULTIES[g.difficulty].diffs} to find · ${fmtTime(DIFFICULTIES[g.difficulty].seconds)}`,
      tx, card.y + 202, `15px ${SANS}`, locked ? '#ff9a9a' : MINT, 'left');
    if (locked) {
      c.fillStyle = 'rgba(18,12,28,0.55)';
      c.beginPath(); c.roundRect(card.x, card.y, card.w, card.h, 16); c.fill();
      text(c, 'LOCKED', card.x + card.w / 2, card.y + card.h / 2, `bold 30px ${SANS}`, INK);
    }
  });
  text(c, 'Mouse: click a difference in either picture   ·   Keys: arrows + Enter mark · H hint · Z magnifier · P pause · M mute',
    640, 700, `16px ${SANS}`, DIM);
}

// ------------------------------------------------------------------- frame
export function drawFrame(c, g, now) {
  backdrop(c);
  if (g.screen === 'menu') { drawMenu(c, g); return; }
  let shakeX = 0;
  if (now < g.shakeUntil) shakeX = Math.sin(now / 18) * 5;
  c.save();
  c.translate(shakeX, 0);
  drawHeader(c, g, now);
  drawPanel(c, g, 0, now);
  drawPanel(c, g, 1, now);
  drawMagnifier(c, g);
  drawFooter(c, g, now);
  c.restore();
  if (g.screen === 'win') drawWin(c, g);
  else if (g.screen === 'timeup') drawTimeup(c, g);
  else if (g.paused) drawPaused(c, g);
}
