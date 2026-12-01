// The player: Pip, a firefly drone. Flies with WASD or arrows, fires glowing
// seeds toward the mouse while it is held, or toward the nearest pest with Space.

import { BLOOM, PLAYER, VIEW } from './config.js';
import { isDown } from './input.js';

export function createPlayer() {
  return {
    x: BLOOM.x,
    y: BLOOM.y + 150,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fireCooldown: 0,
    invulnerable: 0,
    trail: [],
  };
}

export function nearestEnemy(state, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const enemy of state.enemies) {
    const dx = enemy.x - x;
    const dy = enemy.y - y;
    const distance = dx * dx + dy * dy;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = enemy;
    }
  }
  return best;
}

function fireSeed(state, targetX, targetY) {
  const player = state.player;
  const dx = targetX - player.x;
  const dy = targetY - player.y;
  const length = Math.hypot(dx, dy) || 1;
  state.bullets.push({
    x: player.x + (dx / length) * (PLAYER.radius + 6),
    y: player.y + (dy / length) * (PLAYER.radius + 6),
    vx: (dx / length) * PLAYER.bulletSpeed,
    vy: (dy / length) * PLAYER.bulletSpeed,
    radius: PLAYER.bulletRadius,
    life: 0.9,
  });
  player.angle = Math.atan2(dy, dx);
  player.fireCooldown = PLAYER.fireInterval;
  state.sounds.shoot();
}

export function updatePlayer(state, input, dt) {
  const player = state.player;
  if (player.fireCooldown > 0) player.fireCooldown -= dt;
  if (player.invulnerable > 0) player.invulnerable -= dt;

  // Steering: accelerate toward the held direction, drag when no key is held.
  let ax = 0;
  let ay = 0;
  if (isDown(input, 'ArrowLeft', 'a')) ax -= 1;
  if (isDown(input, 'ArrowRight', 'd')) ax += 1;
  if (isDown(input, 'ArrowUp', 'w')) ay -= 1;
  if (isDown(input, 'ArrowDown', 's')) ay += 1;
  if (ax !== 0 || ay !== 0) {
    const length = Math.hypot(ax, ay);
    player.vx += (ax / length) * PLAYER.accel * dt;
    player.vy += (ay / length) * PLAYER.accel * dt;
  }
  const drag = Math.exp(-PLAYER.friction * dt);
  player.vx *= drag;
  player.vy *= drag;
  const speed = Math.hypot(player.vx, player.vy);
  if (speed > PLAYER.speed) {
    player.vx = (player.vx / speed) * PLAYER.speed;
    player.vy = (player.vy / speed) * PLAYER.speed;
  }
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  // The garden walls stop the drone; the bloom's glow pushes it gently out.
  player.x = Math.max(PLAYER.radius, Math.min(VIEW.width - PLAYER.radius, player.x));
  player.y = Math.max(PLAYER.radius, Math.min(VIEW.height - PLAYER.radius, player.y));
  const bloomDx = player.x - BLOOM.x;
  const bloomDy = player.y - BLOOM.y;
  const bloomDistance = Math.hypot(bloomDx, bloomDy);
  const bloomEdge = BLOOM.radius + PLAYER.radius + 4;
  if (bloomDistance < bloomEdge && bloomDistance > 0.01) {
    player.x = BLOOM.x + (bloomDx / bloomDistance) * bloomEdge;
    player.y = BLOOM.y + (bloomDy / bloomDistance) * bloomEdge;
  }

  // A glowing trail follows the drone so fast turns stay readable.
  player.trail.unshift({ x: player.x, y: player.y });
  if (player.trail.length > 14) player.trail.pop();

  // Firing: mouse aims, Space fires at the nearest pest.
  if (player.fireCooldown <= 0) {
    if (input.mouse.down && input.mouse.seen) {
      fireSeed(state, input.mouse.x, input.mouse.y);
    } else if (isDown(input, ' ')) {
      const target = nearestEnemy(state, player.x, player.y);
      if (target) fireSeed(state, target.x, target.y);
      else fireSeed(state, player.x + Math.cos(player.angle), player.y + Math.sin(player.angle));
    }
  }
}
