// Pests: the things that crawl in from the dark to eat the bloom. Each kind
// moves differently — mites march straight, darters zigzag, beetles shrug off
// hits, splitters burst into mites when they pop.

import { BLOOM, ENEMY_TYPES, VIEW, waveSpeedScale } from './config.js';
import { randomRange } from './random.js';

let nextEnemyId = 1;

export function spawnEnemy(state, type, rng) {
  const def = ENEMY_TYPES[type];
  // Start just outside a random edge, pointed at the bloom.
  const side = Math.floor(rng() * 4);
  let x;
  let y;
  if (side === 0) { x = randomRange(rng, 0, VIEW.width); y = -30; }
  else if (side === 1) { x = VIEW.width + 30; y = randomRange(rng, 0, VIEW.height); }
  else if (side === 2) { x = randomRange(rng, 0, VIEW.width); y = VIEW.height + 30; }
  else { x = -30; y = randomRange(rng, 0, VIEW.height); }
  const speed = def.speed * waveSpeedScale(state.wave) * randomRange(rng, 0.92, 1.08);
  state.enemies.push({
    id: nextEnemyId++,
    type,
    x,
    y,
    radius: def.radius,
    speed,
    health: def.health,
    maxHealth: def.health,
    score: def.score,
    color: def.color,
    spikes: def.spikes,
    wobble: randomRange(rng, 0, Math.PI * 2),
    wobbleSpeed: randomRange(rng, 2.2, 3.6),
    hitFlash: 0,
  });
}

export function splitEnemy(state, enemy) {
  // A splitter pops into two mites that scatter away from the bloom.
  for (let i = 0; i < 2; i++) {
    const angle = Math.atan2(enemy.y - BLOOM.y, enemy.x - BLOOM.x) + (i === 0 ? 0.7 : -0.7);
    const mite = ENEMY_TYPES.mite;
    state.enemies.push({
      id: nextEnemyId++,
      type: 'mite',
      x: enemy.x + Math.cos(angle) * 18,
      y: enemy.y + Math.sin(angle) * 18,
      radius: mite.radius,
      speed: mite.speed * 1.35 * waveSpeedScale(state.wave),
      health: 1,
      maxHealth: 1,
      score: mite.score,
      color: mite.color,
      spikes: mite.spikes,
      wobble: 0,
      wobbleSpeed: 3,
      hitFlash: 0,
    });
  }
}

export function updateEnemies(state, dt) {
  for (const enemy of state.enemies) {
    if (enemy.hitFlash > 0) enemy.hitFlash -= dt;
    enemy.wobble += enemy.wobbleSpeed * dt;
    const dx = BLOOM.x - enemy.x;
    const dy = BLOOM.y - enemy.y;
    const distance = Math.hypot(dx, dy) || 1;
    // Darters zigzag across their path; the rest wobble gently.
    const wobbleAmount = enemy.type === 'darter' ? 0.55 : 0.16;
    const perpendicular = Math.sin(enemy.wobble) * wobbleAmount;
    const nx = dx / distance;
    const ny = dy / distance;
    const mx = nx - ny * perpendicular;
    const my = ny + nx * perpendicular;
    const moveLength = Math.hypot(mx, my) || 1;
    enemy.x += (mx / moveLength) * enemy.speed * dt;
    enemy.y += (my / moveLength) * enemy.speed * dt;
  }
}
