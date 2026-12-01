// Screenshot scenes: `?shot=start`, `?shot=play` or `?shot=end` (with an
// optional `&seed=`) build one fixed, frozen frame of the game so the maker
// can photograph it. Nothing here runs during normal play.

import { BLOOM, ENEMY_TYPES } from './config.js';
import { createSeededRandom, randomRange } from './random.js';
import { createPlayer } from './player.js';
import { startWave } from './waves.js';

function placeEnemy(state, type, angle, distance, rng) {
  const def = ENEMY_TYPES[type];
  state.enemies.push({
    id: 1000 + state.enemies.length,
    type,
    x: BLOOM.x + Math.cos(angle) * distance,
    y: BLOOM.y + Math.sin(angle) * distance,
    radius: def.radius,
    speed: def.speed,
    health: def.health,
    maxHealth: def.health,
    score: def.score,
    color: def.color,
    spikes: def.spikes,
    wobble: randomRange(rng, 0, Math.PI * 2),
    wobbleSpeed: 3,
    hitFlash: 0,
  });
}

function seedPlayScene(state, rng) {
  state.phase = 'playing';
  state.score = 1250;
  state.lives = 3;
  state.wave = 3;
  state.chain = 4;
  state.multiplier = 4;
  state.comboTimer = 1.8;
  state.player = createPlayer();
  state.player.x = 330;
  state.player.y = 430;
  state.player.angle = -0.6;
  state.player.trail = [
    { x: 300, y: 452 },
    { x: 312, y: 444 },
    { x: 322, y: 437 },
  ];
  // A busy mid-wave garden: every pest kind on screen, a beetle already hurt.
  placeEnemy(state, 'mite', -2.4, 300, rng);
  placeEnemy(state, 'mite', -1.2, 260, rng);
  placeEnemy(state, 'darter', -0.5, 210, rng);
  placeEnemy(state, 'darter', 2.6, 320, rng);
  placeEnemy(state, 'splitter', 1.1, 240, rng);
  placeEnemy(state, 'beetle', 0.4, 180, rng);
  placeEnemy(state, 'beetle', -2.9, 200, rng);
  state.enemies[5].health = 1;
  // Seeds in flight toward the pests, pollen drifting, a fresh burst.
  state.bullets = [
    { x: 380, y: 400, vx: 400, vy: -300, radius: 5, life: 0.8 },
    { x: 420, y: 380, vx: 500, vy: -200, radius: 5, life: 0.7 },
    { x: 350, y: 415, vx: 300, vy: -380, radius: 5, life: 0.85 },
  ];
  state.pollens = [
    { x: 560, y: 250, vx: 0, vy: -10, radius: 7, age: 0.4, life: 8 },
    { x: 610, y: 420, vx: 0, vy: -8, radius: 7, age: 1.2, life: 7 },
    { x: 380, y: 210, vx: 0, vy: -12, radius: 7, age: 0.2, life: 8 },
  ];
  state.particles = [];
  for (let i = 0; i < 10; i++) {
    const angle = randomRange(rng, 0, Math.PI * 2);
    state.particles.push({
      x: 640 + Math.cos(angle) * 24,
      y: 380 + Math.sin(angle) * 24,
      vx: Math.cos(angle) * 120,
      vy: Math.sin(angle) * 120,
      radius: 2.5,
      color: '#ff5da2',
      age: 0.15,
      life: 0.7,
    });
  }
  state.floats = [
    { x: 640, y: 350, text: '+50 CLOSE CALL!', color: '#ffb347', age: 0.2, life: 0.9 },
    { x: 560, y: 230, text: '+20', color: '#fdf6d8', age: 0.1, life: 0.9 },
  ];
  state.banner = { text: 'WAVE 3 — NEW PEST: SPLITTERS!', age: 0.6, life: 2.4 };
  startWave(state, 3);
  state.spawnQueue = [];
  state.banner = { text: 'WAVE 3 — NEW PEST: SPLITTERS!', age: 0.6, life: 2.4 };
}

function seedEndScene(state) {
  state.phase = 'gameover';
  state.score = 3420;
  state.wave = 6;
  state.lives = 0;
  state.best = 3420;
  state.bloomPetals = 0;
  state.player = createPlayer();
  state.player.x = 330;
  state.player.y = 430;
}

export function applyShotMode(state, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') || '1') || 1;
  const rng = createSeededRandom(seed);
  state.seed = seed;
  state.frozen = true;
  state.player = createPlayer();
  if (shot === 'start') {
    state.phase = 'title';
    state.score = 0;
    state.lives = 3;
    state.wave = 1;
  } else if (shot === 'play') {
    seedPlayScene(state, rng);
  } else if (shot === 'end') {
    seedEndScene(state);
  } else {
    return false;
  }
  return true;
}
