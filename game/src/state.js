// state.js — game rules for Ember Atelier: levels, difficulty, scoring,
// hints, mistakes, timer and win/lose. Pure logic, no drawing, so the
// screenshot presets and the browser share exactly one rule set.

import { SCENES } from './scenes.js';

export const DIFFICULTIES = [
  { id: 'cozy', name: 'Cozy', diffs: 5, seconds: 240, hints: 3, blurb: '5 differences · relaxed clock' },
  { id: 'classic', name: 'Classic', diffs: 7, seconds: 210, hints: 2, blurb: '7 differences · the house standard' },
  { id: 'eagle', name: 'Eagle Eye', diffs: 10, seconds: 180, hints: 1, blurb: '10 differences · sneaky ones included' },
];

export function newGame() {
  return {
    screen: 'menu', // menu | play | win | timeup
    paused: false,
    sceneIndex: 0,
    difficulty: 1,
    active: [], // diff objects in play this round
    found: new Set(),
    foundAt: {}, // diff id -> timestamp of the find (marker pop animation)
    mistakes: 0,
    hintsLeft: 0,
    hintsUsed: 0,
    timeLeft: 0,
    timeTotal: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    message: '',
    messageUntil: 0,
    hintId: null,
    hintUntil: 0,
    wrongAt: null, // {panel, x, y, until}
    cursor: { panel: 0, x: 302, y: 260, visible: false },
    mouse: { panel: -1, x: 0, y: 0 },
    magnifier: false,
    unlocked: 1, // scenes unlocked (progression)
    stars: {}, // scene id -> best stars
    totalScore: 0,
    shakeUntil: 0,
  };
}

export function startRound(g, sceneIndex, difficulty, now) {
  const scene = SCENES[sceneIndex];
  const diff = DIFFICULTIES[difficulty];
  g.screen = 'play';
  g.paused = false;
  g.sceneIndex = sceneIndex;
  g.difficulty = difficulty;
  // The first `diffs` entries are the fair ones; Eagle Eye reaches the sneaky tail.
  g.active = scene.diffs.slice(0, Math.min(diff.diffs, scene.diffs.length));
  g.found = new Set();
  g.foundAt = {};
  g.mistakes = 0;
  g.hintsLeft = diff.hints;
  g.hintsUsed = 0;
  g.timeTotal = diff.seconds;
  g.timeLeft = diff.seconds;
  g.score = 0;
  g.combo = 0;
  g.bestCombo = 0;
  g.hintId = null;
  g.wrongAt = null;
  g.message = `Find ${g.active.length} differences`;
  g.messageUntil = now + 2600;
  g.cursor = { panel: 0, x: 302, y: 260, visible: false };
  return g;
}

export const remaining = (g) => g.active.length - g.found.size;
export const alteredSet = (g) => new Set(g.active.map((d) => d.id));

// A click (or keyboard mark) at panel coords. Returns 'found'|'wrong'|'already'|null.
export function markAt(g, panel, x, y, now) {
  if (g.screen !== 'play' || g.paused) return null;
  let best = null, bestDist = Infinity;
  for (const d of g.active) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best && g.found.has(best.id)) {
    g.message = 'Already found that one';
    g.messageUntil = now + 1400;
    return 'already';
  }
  if (best) {
    g.found.add(best.id);
    g.foundAt[best.id] = now;
    g.combo += 1;
    g.bestCombo = Math.max(g.bestCombo, g.combo);
    const gained = 100 + (g.combo - 1) * 25;
    g.score += gained;
    if (g.hintId === best.id) g.hintId = null;
    g.message = `${best.label}  +${gained}`;
    g.messageUntil = now + 2400;
    if (remaining(g) === 0) finishRound(g, now);
    return 'found';
  }
  g.mistakes += 1;
  g.combo = 0;
  g.timeLeft = Math.max(0, g.timeLeft - 10);
  g.wrongAt = { panel, x, y, until: now + 650 };
  g.shakeUntil = now + 280;
  g.message = 'Not there — minus 10 seconds';
  g.messageUntil = now + 1600;
  if (g.timeLeft <= 0) g.screen = 'timeup';
  return 'wrong';
}

export function useHint(g, now) {
  if (g.screen !== 'play' || g.paused || g.hintsLeft <= 0) return null;
  const left = g.active.filter((d) => !g.found.has(d.id));
  if (!left.length) return null;
  // Hint the difference the player has had longest to spot: the sneakiest remaining.
  const target = left[left.length - 1];
  g.hintsLeft -= 1;
  g.hintsUsed += 1;
  g.combo = 0;
  g.hintId = target.id;
  g.hintUntil = now + 3200;
  g.message = 'Hint: watch the pulsing ring';
  g.messageUntil = now + 2000;
  return target;
}

export function tick(g, dtSeconds, now) {
  if (g.screen !== 'play' || g.paused) return;
  g.timeLeft -= dtSeconds;
  if (g.timeLeft <= 0) {
    g.timeLeft = 0;
    g.screen = 'timeup';
    g.message = 'Time up';
    g.messageUntil = now + 3000;
  }
}

function finishRound(g, now) {
  const timeBonus = Math.round(g.timeLeft) * 5;
  g.score += timeBonus;
  g.timeBonus = timeBonus;
  let stars = 1;
  if (g.mistakes <= 3 && g.hintsUsed <= 1) stars = 2;
  if (g.mistakes === 0 && g.hintsUsed === 0 && g.timeLeft > g.timeTotal * 0.25) stars = 3;
  g.roundStars = stars;
  const scene = SCENES[g.sceneIndex];
  g.stars[scene.id] = Math.max(g.stars[scene.id] || 0, stars);
  g.unlocked = Math.max(g.unlocked, Math.min(SCENES.length, g.sceneIndex + 2));
  g.totalScore += g.score;
  g.screen = 'win';
  g.message = 'Scene complete';
  g.messageUntil = now + 3000;
}

export function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
