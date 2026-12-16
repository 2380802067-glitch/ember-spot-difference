// main.js — browser glue for Ember Atelier: canvas sizing, mouse and
// keyboard input, the game loop, and ?shot= presets used for screenshots.

import { SCENES, PW, PH } from './scenes.js';
import { newGame, startRound, markAt, useHint, tick, remaining } from './state.js';
import {
  W, H, PANEL_X, PANEL_Y, drawFrame,
  footerButtons, difficultyPills, sceneCards, overlayButtons,
} from './render.js';
import { sound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const g = newGame();

// Restore progression (stars / unlocked scenes) between visits.
try {
  const saved = JSON.parse(localStorage.getItem('ember-atelier') || '{}');
  if (saved.stars) g.stars = saved.stars;
  if (saved.unlocked) g.unlocked = Math.min(SCENES.length, saved.unlocked);
  if (typeof saved.difficulty === 'number') g.difficulty = saved.difficulty;
} catch { /* private mode: play without saving */ }

function save() {
  try {
    localStorage.setItem('ember-atelier', JSON.stringify(
      { stars: g.stars, unlocked: g.unlocked, difficulty: g.difficulty }));
  } catch { /* ignore */ }
}

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = Math.round(W * scale * (window.devicePixelRatio || 1));
  canvas.height = Math.round(H * scale * (window.devicePixelRatio || 1));
  canvas.style.width = `${Math.round(W * scale)}px`;
  canvas.style.height = `${Math.round(H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * W,
    y: ((ev.clientY - r.top) / r.height) * H,
  };
}
const inRect = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;

function panelAt(p) {
  for (let panel = 0; panel < 2; panel++) {
    const x = p.x - PANEL_X[panel], y = p.y - PANEL_Y;
    if (x >= 0 && x <= PW && y >= 0 && y <= PH) return { panel, x, y };
  }
  return null;
}

function announce() {
  status.textContent = g.screen === 'play'
    ? `${g.found.size} of ${g.active.length} found, ${remaining(g)} remaining. ${g.message}`
    : g.message;
}

function doMark(panel, x, y) {
  const before = g.screen;
  const result = markAt(g, panel, x, y, performance.now());
  if (result === 'found') {
    if (g.screen === 'win' && before === 'play') { sound.win(); save(); }
    else sound.found(g.combo);
  } else if (result === 'wrong') {
    sound.wrong();
    if (g.screen === 'timeup') sound.timeup();
  }
  announce();
}

function pressButton(id) {
  const now = performance.now();
  sound.click();
  if (id === 'hint') { if (useHint(g, now)) sound.hint(); }
  else if (id === 'zoom') g.magnifier = !g.magnifier;
  else if (id === 'pause' || id === 'resume') g.paused = !g.paused;
  else if (id === 'menu') { g.screen = 'menu'; g.paused = false; }
  else if (id === 'next') {
    if (g.screen === 'timeup') startRound(g, g.sceneIndex, g.difficulty, now);
    else startRound(g, (g.sceneIndex + 1) % SCENES.length, g.difficulty, now);
  } else if (id === 'replay') startRound(g, g.sceneIndex, g.difficulty, now);
  announce();
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toGame(ev);
  const hit = panelAt(p);
  g.mouse = hit || { panel: -1, x: 0, y: 0 };
  canvas.style.cursor = hit && g.screen === 'play' ? 'crosshair' : 'pointer';
});

canvas.addEventListener('pointerdown', (ev) => {
  const p = toGame(ev);
  const now = performance.now();
  if (g.screen === 'menu') {
    for (const pill of difficultyPills())
      if (inRect(p, pill)) { g.difficulty = pill.id; sound.click(); save(); return; }
    for (const card of sceneCards())
      if (inRect(p, card) && card.id < g.unlocked) {
        startRound(g, card.id, g.difficulty, now);
        sound.click(); announce(); return;
      }
    return;
  }
  if (g.screen === 'win' || g.screen === 'timeup' || g.paused) {
    for (const b of overlayButtons(g)) if (inRect(p, b)) { pressButton(b.id); return; }
    if (g.paused) return;
    return;
  }
  for (const b of footerButtons()) if (inRect(p, b)) { pressButton(b.id); return; }
  const hit = panelAt(p);
  if (hit) {
    g.cursor = { panel: hit.panel, x: hit.x, y: hit.y, visible: false };
    doMark(hit.panel, hit.x, hit.y);
  }
});

window.addEventListener('keydown', (ev) => {
  const now = performance.now();
  const key = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) ev.preventDefault();
  if (key === 'm') { sound.toggleMute(); return; }
  if (g.screen === 'menu') {
    if (key >= '1' && key <= '6') {
      const i = Number(key) - 1;
      if (i < g.unlocked) { startRound(g, i, g.difficulty, now); announce(); }
    } else if (key === 'enter') { startRound(g, 0, g.difficulty, now); announce(); }
    return;
  }
  if (key === 'escape') { pressButton('menu'); return; }
  if (g.screen === 'win' || g.screen === 'timeup') {
    if (key === 'enter') pressButton('next');
    else if (key === 'r') pressButton('replay');
    return;
  }
  if (key === 'p') { pressButton('pause'); return; }
  if (g.paused) return;
  if (key === 'h') { pressButton('hint'); return; }
  if (key === 'z') { pressButton('zoom'); return; }
  const step = ev.shiftKey ? 42 : 16;
  const cur = g.cursor;
  if (key.startsWith('arrow')) {
    cur.visible = true;
    if (key === 'arrowleft') cur.x -= step;
    if (key === 'arrowright') cur.x += step;
    if (key === 'arrowup') cur.y -= step;
    if (key === 'arrowdown') cur.y += step;
    if (cur.x < 0 && cur.panel === 1) { cur.panel = 0; cur.x += PW; }
    if (cur.x > PW && cur.panel === 0) { cur.panel = 1; cur.x -= PW; }
    cur.x = Math.max(0, Math.min(PW, cur.x));
    cur.y = Math.max(0, Math.min(PH, cur.y));
  } else if (key === 'tab') {
    ev.preventDefault();
    cur.visible = true;
    cur.panel = 1 - cur.panel;
  } else if (key === 'enter' || key === ' ') {
    cur.visible = true;
    doMark(cur.panel, cur.x, cur.y);
  }
});

// ------------------------------------------------------- screenshot presets
// ?shot=cover|harbor|menu|hint poses the game exactly as the screenshots show.
function applyShot(name) {
  const now = performance.now();
  g.unlocked = SCENES.length;
  if (name === 'cover') {
    startRound(g, 0, 1, now - 60000);
    ['lamp', 'clock', 'moon'].forEach((id, i) => {
      g.found.add(id); g.foundAt[id] = now - 4000 + i * 900;
    });
    g.score = 350; g.combo = 3; g.bestCombo = 3;
    g.timeLeft = 168; g.message = 'The crescent moon became full  +150';
    g.messageUntil = now + 60000;
  } else if (name === 'harbor') {
    startRound(g, 1, 2, now - 90000);
    ['sail', 'lighthouse', 'beam', 'flag'].forEach((id, i) => {
      g.found.add(id); g.foundAt[id] = now - 5000 + i * 900;
    });
    g.score = 550; g.combo = 4; g.bestCombo = 4; g.mistakes = 1;
    g.timeLeft = 121; g.message = 'The boat flag changed colour  +175';
    g.messageUntil = now + 60000;
  } else if (name === 'hint') {
    startRound(g, 5, 1, now - 45000);
    ['ring', 'telescope'].forEach((id, i) => {
      g.found.add(id); g.foundAt[id] = now - 3000 + i * 900;
    });
    g.score = 225; g.combo = 2; g.bestCombo = 2;
    g.timeLeft = 154; g.hintsLeft = 1; g.hintsUsed = 1;
    g.hintId = 'comet'; g.hintUntil = now + 60000;
    g.magnifier = true;
    g.mouse = { panel: 1, x: 384, y: 262 };
    g.message = 'Hint: watch the pulsing ring';
    g.messageUntil = now + 60000;
  } else if (name === 'menu') {
    g.screen = 'menu';
    g.stars = { workshop: 3, harbor: 2, greenhouse: 1 };
  } else if (name === 'win') {
    startRound(g, 4, 1, now - 120000);
    g.active.forEach((d) => { g.found.add(d.id); g.foundAt[d.id] = now - 2000; });
    g.mistakes = 1; g.hintsUsed = 0; g.bestCombo = 5; g.timeLeft = 74;
    g.score = 1245; g.timeBonus = 370; g.roundStars = 2; g.screen = 'win';
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);

// -------------------------------------------------------------------- loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const before = g.screen;
  if (!shot) tick(g, dt, now);
  if (before === 'play' && g.screen === 'timeup') { sound.timeup(); announce(); }
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  drawFrame(ctx, g, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
