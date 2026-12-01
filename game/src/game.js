// The game itself: state, the update step, collisions, scoring, lives, and
// the rules that turn a wave into the next one or into game over.

import { BLOOM, CLOSE_CALL, COMBO, PLAYER } from './config.js';
import { spawnEnemy, splitEnemy, updateEnemies } from './enemies.js';
import { dropPollen, updatePollen } from './pollen.js';
import { createPlayer, updatePlayer } from './player.js';
import { startWave, updateSpawning } from './waves.js';

export function createGame(sounds) {
  return {
    phase: 'title',
    paused: false,
    time: 0,
    seed: 20261201,
    score: 0,
    best: 0,
    lives: PLAYER.startLives,
    wave: 1,
    chain: 0,
    multiplier: 1,
    comboTimer: 0,
    player: null,
    bullets: [],
    enemies: [],
    pollens: [],
    particles: [],
    floats: [],
    spawnQueue: [],
    spawnTimer: 0,
    spawnInterval: 1,
    banner: null,
    clearTimer: 0,
    bloomPetals: BLOOM.petals,
    flashRed: 0,
    sounds,
    stars: makeStars(),
    fireflies: makeFireflies(),
  };
}

function makeStars() {
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: Math.random() * 960,
      y: Math.random() * 640,
      radius: Math.random() * 1.6 + 0.4,
      twinkle: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.8,
    });
  }
  return stars;
}

function makeFireflies() {
  const flies = [];
  for (let i = 0; i < 14; i++) {
    flies.push({
      x: Math.random() * 960,
      y: Math.random() * 640,
      angle: Math.random() * Math.PI * 2,
      speed: 12 + Math.random() * 20,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return flies;
}

export function startGame(state) {
  state.phase = 'playing';
  state.paused = false;
  state.score = 0;
  state.lives = PLAYER.startLives;
  state.chain = 0;
  state.multiplier = 1;
  state.comboTimer = 0;
  state.bullets = [];
  state.enemies = [];
  state.pollens = [];
  state.particles = [];
  state.floats = [];
  state.shake = 0;
  state.flashRed = 0;
  state.clearTimer = 0;
  state.bloomPetals = BLOOM.petals;
  state.player = createPlayer();
  startWave(state, 1);
}

export function addScore(state, base, x, y, label) {
  const gained = Math.round(base * state.multiplier * (label === 'CLOSE CALL!' ? CLOSE_CALL.bonus : 1));
  state.score += gained;
  state.floats.push({
    x,
    y: y - 14,
    text: `+${gained}${label ? ` ${label}` : ''}`,
    color: label ? '#ffb347' : '#fdf6d8',
    age: 0,
    life: 0.9,
  });
  return gained;
}

export function registerKill(state, enemy) {
  state.chain += 1;
  state.multiplier = Math.min(COMBO.maxMultiplier, state.chain);
  state.comboTimer = COMBO.windowSeconds;
  const bloomDistance = Math.hypot(enemy.x - BLOOM.x, enemy.y - BLOOM.y);
  const closeCall = bloomDistance < CLOSE_CALL.radius;
  addScore(state, enemy.score, enemy.x, enemy.y, closeCall ? 'CLOSE CALL!' : null);
  burst(state, enemy.x, enemy.y, enemy.color, enemy.type === 'beetle' ? 22 : 12);
  state.sounds.kill();
  if (enemy.type === 'splitter') splitEnemy(state, enemy);
  if (Math.random() < 0.45) dropPollen(state, enemy.x, enemy.y, Math.random);
}

export function burst(state, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 220;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 1.5 + Math.random() * 3,
      color,
      age: 0,
      life: 0.4 + Math.random() * 0.45,
    });
  }
}

export function loseLife(state, reason, x, y) {
  if (state.player.invulnerable > 0 || state.phase !== 'playing') return;
  state.lives -= 1;
  state.chain = 0;
  state.multiplier = 1;
  state.comboTimer = 0;
  state.shake = 10;
  state.flashRed = 0.35;
  state.player.invulnerable = PLAYER.invulnerableSeconds;
  state.floats.push({
    x,
    y: y - 20,
    text: reason,
    color: '#ff5d73',
    age: 0,
    life: 1.2,
  });
  burst(state, x, y, '#ff5d73', 18);
  state.sounds.hurt();
  if (state.lives <= 0) endGame(state);
}

export function endGame(state) {
  state.phase = 'gameover';
  state.best = Math.max(state.best, state.score);
  state.sounds.gameOver();
}

function updateBullets(state, dt) {
  for (let i = state.bullets.length - 1; i >= 0; i--) {
    const bullet = state.bullets[i];
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
    bullet.life -= dt;
    if (bullet.life <= 0 || bullet.x < -20 || bullet.x > 980 || bullet.y < -20 || bullet.y > 660) {
      state.bullets.splice(i, 1);
    }
  }
}

function collideBullets(state) {
  for (let i = state.bullets.length - 1; i >= 0; i--) {
    const bullet = state.bullets[i];
    for (let j = state.enemies.length - 1; j >= 0; j--) {
      const enemy = state.enemies[j];
      const dx = bullet.x - enemy.x;
      const dy = bullet.y - enemy.y;
      const reach = bullet.radius + enemy.radius;
      if (dx * dx + dy * dy < reach * reach) {
        state.bullets.splice(i, 1);
        enemy.health -= 1;
        enemy.hitFlash = 0.12;
        if (enemy.health <= 0) {
          state.enemies.splice(j, 1);
          registerKill(state, enemy);
        }
        break;
      }
    }
  }
}

function collidePlayer(state) {
  const player = state.player;
  if (player.invulnerable > 0) return;
  for (let j = state.enemies.length - 1; j >= 0; j--) {
    const enemy = state.enemies[j];
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const reach = PLAYER.radius + enemy.radius - 3;
    if (dx * dx + dy * dy < reach * reach) {
      state.enemies.splice(j, 1);
      burst(state, enemy.x, enemy.y, enemy.color, 10);
      loseLife(state, 'STUNG!', player.x, player.y);
      return;
    }
  }
}

function collideBloom(state) {
  for (let j = state.enemies.length - 1; j >= 0; j--) {
    const enemy = state.enemies[j];
    const dx = enemy.x - BLOOM.x;
    const dy = enemy.y - BLOOM.y;
    if (Math.hypot(dx, dy) < BLOOM.radius - 6) {
      state.enemies.splice(j, 1);
      state.bloomPetals = Math.max(0, (state.bloomPetals ?? BLOOM.petals) - 1);
      burst(state, BLOOM.x, BLOOM.y, '#ff8fb0', 14);
      state.shake = 12;
      state.flashRed = 0.3;
      state.sounds.bite();
      state.floats.push({
        x: BLOOM.x,
        y: BLOOM.y - BLOOM.radius - 18,
        text: 'THE BLOOM WAS BITTEN!',
        color: '#ff8fb0',
        age: 0,
        life: 1.3,
      });
      loseLife(state, 'PETAL LOST', BLOOM.x, BLOOM.y - BLOOM.radius);
    }
  }
}

function updateParticles(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const particle = state.particles[i];
    particle.age += dt;
    if (particle.age >= particle.life) {
      state.particles.splice(i, 1);
      continue;
    }
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= Math.exp(-2.4 * dt);
    particle.vy *= Math.exp(-2.4 * dt);
  }
  for (let i = state.floats.length - 1; i >= 0; i--) {
    const floatText = state.floats[i];
    floatText.age += dt;
    if (floatText.age >= floatText.life) state.floats.splice(i, 1);
  }
}

function updateAmbient(state, dt) {
  for (const star of state.stars) star.twinkle += star.speed * dt;
  for (const fly of state.fireflies) {
    fly.phase += dt;
    fly.angle += (Math.sin(fly.phase * 0.7) * 0.9) * dt;
    fly.x += Math.cos(fly.angle) * fly.speed * dt;
    fly.y += Math.sin(fly.angle) * fly.speed * dt;
    if (fly.x < -10) fly.x = 970;
    if (fly.x > 970) fly.x = -10;
    if (fly.y < -10) fly.y = 650;
    if (fly.y > 650) fly.y = -10;
  }
}

export function updateGame(state, input, dt) {
  state.time += dt;
  updateAmbient(state, dt);
  if (state.banner) {
    state.banner.age += dt;
    if (state.banner.age >= state.banner.life) state.banner = null;
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 26);
  if (state.flashRed > 0) state.flashRed = Math.max(0, state.flashRed - dt);
  if (state.phase === 'waveclear') {
    // A breather between waves: the drone can still fly and gather pollen.
    updatePlayer(state, input, dt);
    updatePollen(state, dt);
    updateParticles(state, dt);
    state.clearTimer -= dt;
    if (state.clearTimer <= 0) {
      startWave(state, state.wave + 1);
      state.phase = 'playing';
    }
    return;
  }
  if (state.phase !== 'playing' || state.paused) {
    updateParticles(state, dt);
    return;
  }

  // The combo clock only ticks while playing.
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) {
      state.chain = 0;
      state.multiplier = 1;
    }
  }

  updatePlayer(state, input, dt);
  updateSpawning(state, dt, spawnEnemy);
  updateEnemies(state, dt);
  updateBullets(state, dt);
  collideBullets(state);
  collidePlayer(state);
  collideBloom(state);
  updatePollen(state, dt);
  updateParticles(state, dt);

  // The wave is won when nothing is left to spawn and nothing is left alive.
  if (state.spawnQueue.length === 0 && state.enemies.length === 0 && state.phase === 'playing') {
    const bonus = 100 * state.wave;
    state.score += bonus;
    state.banner = { text: `WAVE ${state.wave} CLEAR!  +${bonus}`, age: 0, life: 2.6 };
    state.sounds.waveClear();
    state.bloomPetals = Math.min(BLOOM.petals, state.bloomPetals + 1);
    state.phase = 'waveclear';
    state.clearTimer = 2.2;
  }
}
