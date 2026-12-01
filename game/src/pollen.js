// Pollen: golden motes that pop out of pests. They drift, sparkle, and get
// pulled toward the drone when it comes close — collecting one feeds the combo.

import { COMBO, VIEW } from './config.js';
import { randomRange } from './random.js';

export function dropPollen(state, x, y, rng) {
  state.pollens.push({
    x,
    y,
    vx: randomRange(rng, -24, 24),
    vy: randomRange(rng, -30, -6),
    radius: 7,
    age: 0,
    life: 9,
  });
}

export function updatePollen(state, dt) {
  const player = state.player;
  for (let i = state.pollens.length - 1; i >= 0; i--) {
    const pollen = state.pollens[i];
    pollen.age += dt;
    pollen.life -= dt;
    if (pollen.life <= 0) {
      state.pollens.splice(i, 1);
      continue;
    }
    // A gentle drift, then a magnet pull once the drone is near.
    const dx = player.x - pollen.x;
    const dy = player.y - pollen.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 110 && distance > 1) {
      const pull = 560 * (1 - distance / 110);
      pollen.vx += (dx / distance) * pull * dt;
      pollen.vy += (dy / distance) * pull * dt;
    } else {
      pollen.vx *= Math.exp(-1.2 * dt);
      pollen.vy *= Math.exp(-1.2 * dt);
    }
    pollen.x += pollen.vx * dt;
    pollen.y += pollen.vy * dt;
    pollen.x = Math.max(8, Math.min(VIEW.width - 8, pollen.x));
    pollen.y = Math.max(8, Math.min(VIEW.height - 8, pollen.y));

    // Collected: a little score, a little more combo time, a chime.
    if (distance < player.radius + pollen.radius + 6) {
      state.pollens.splice(i, 1);
      const gained = 5 * state.multiplier;
      state.score += gained;
      state.comboTimer = Math.min(COMBO.windowSeconds, state.comboTimer + COMBO.pollenBonusSeconds);
      state.sounds.pollen();
      state.floats.push({
        x: pollen.x,
        y: pollen.y - 10,
        text: `+${gained}`,
        color: '#ffe98a',
        age: 0,
        life: 0.8,
      });
    }
  }
}
