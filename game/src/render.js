// Rendering: everything the player sees, drawn on one canvas — the night
// garden, the bloom, the drone and the pests, the HUD, and the title and
// game-over screens. The HUD is drawn here so every screenshot carries it.

import { BLOOM, COLORS, PLAYER, VIEW } from './config.js';

function drawBackground(ctx, state) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, COLORS.backgroundTop);
  gradient.addColorStop(1, COLORS.backgroundBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  for (const star of state.stars) {
    const alpha = 0.25 + 0.55 * Math.abs(Math.sin(star.twinkle));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = COLORS.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Fireflies drift through the garden for depth.
  for (const fly of state.fireflies) {
    const glow = 0.35 + 0.3 * Math.sin(fly.phase * 2.4);
    ctx.globalAlpha = Math.max(0.05, glow);
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath();
    ctx.arc(fly.x, fly.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // A soft glow pool under the bloom.
  const pool = ctx.createRadialGradient(BLOOM.x, BLOOM.y, 10, BLOOM.x, BLOOM.y, 190);
  pool.addColorStop(0, 'rgba(255, 190, 90, 0.16)');
  pool.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = pool;
  ctx.fillRect(BLOOM.x - 190, BLOOM.y - 190, 380, 380);
}

function drawPetal(ctx, x, y, angle, length, width, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(width, -length * 0.4, width, length * 0.4, 0, length);
  ctx.bezierCurveTo(-width, length * 0.4, -width, -length * 0.4, 0, 0);
  ctx.fill();
  ctx.restore();
}

function drawBloom(ctx, state) {
  const petals = state.bloomPetals ?? BLOOM.petals;
  const pulse = 1 + 0.05 * Math.sin(state.time * 2.2);
  const glow = ctx.createRadialGradient(BLOOM.x, BLOOM.y, 6, BLOOM.x, BLOOM.y, BLOOM.radius * 2.4);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.5)');
  glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(BLOOM.x, BLOOM.y, BLOOM.radius * 2.4, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < BLOOM.petals; i++) {
    const angle = (i / BLOOM.petals) * Math.PI * 2 - Math.PI / 2;
    const alive = i < petals;
    const petalColor = alive ? (i % 2 === 0 ? '#ff8fb0' : '#ff6f9f') : '#4a4468';
    const tipX = BLOOM.x + Math.cos(angle) * BLOOM.radius * 0.62 * pulse;
    const tipY = BLOOM.y + Math.sin(angle) * BLOOM.radius * 0.62 * pulse;
    drawPetal(ctx, tipX, tipY, angle + Math.PI / 2, BLOOM.radius * 0.85 * pulse, 15, petalColor);
  }

  // The glowing heart of the bloom.
  ctx.fillStyle = '#ffe98a';
  ctx.beginPath();
  ctx.arc(BLOOM.x, BLOOM.y, 17 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9d00';
  ctx.beginPath();
  ctx.arc(BLOOM.x, BLOOM.y, 9 * pulse, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlayer(ctx, state) {
  const player = state.player;
  if (!player) return;
  // No drone on the title or game-over screens: it would sit on the text.
  if (state.phase === 'title' || state.phase === 'gameover') return;
  if (player.invulnerable > 0 && Math.floor(state.time * 14) % 2 === 0) return;

  // Trail, fading back along the flight path.
  for (let i = player.trail.length - 1; i >= 0; i--) {
    const point = player.trail[i];
    const alpha = (1 - i / player.trail.length) * 0.45;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(point.x, point.y, 4.5 * (1 - i / player.trail.length) + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);
  // The drone: a bright dart with beating wings.
  const wing = Math.sin(state.time * 34) * 5;
  ctx.fillStyle = 'rgba(255, 210, 63, 0.55)';
  ctx.beginPath();
  ctx.moveTo(-4, -6);
  ctx.lineTo(-14, -16 - wing);
  ctx.lineTo(-16, -4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-14, 16 + wing);
  ctx.lineTo(-16, 4);
  ctx.closePath();
  ctx.fill();
  const body = ctx.createLinearGradient(-14, 0, 18, 0);
  body.addColorStop(0, '#ff9d00');
  body.addColorStop(1, '#ffe98a');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(19, 0);
  ctx.lineTo(-10, -10);
  ctx.lineTo(-15, 0);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a1440';
  ctx.beginPath();
  ctx.arc(7, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // A soft halo so the drone reads against dark pests.
  const halo = ctx.createRadialGradient(player.x, player.y, 4, player.x, player.y, 34);
  halo.addColorStop(0, 'rgba(255, 210, 63, 0.28)');
  halo.addColorStop(1, 'rgba(255, 210, 63, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(player.x, player.y, 34, 0, Math.PI * 2);
  ctx.fill();
}

function drawSpikyBody(ctx, enemy) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.rotate(enemy.wobble * 0.4);
  ctx.fillStyle = enemy.color;
  ctx.beginPath();
  for (let i = 0; i < enemy.spikes * 2; i++) {
    const angle = (i / (enemy.spikes * 2)) * Math.PI * 2;
    const radius = i % 2 === 0 ? enemy.radius : enemy.radius * 0.62;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(10, 8, 30, 0.55)';
  ctx.beginPath();
  ctx.arc(0, 0, enemy.radius * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-enemy.radius * 0.18, -enemy.radius * 0.18, enemy.radius * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBeetle(ctx, enemy) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.rotate(Math.atan2(BLOOM.y - enemy.y, BLOOM.x - enemy.x));
  ctx.fillStyle = enemy.color;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const x = Math.cos(angle) * enemy.radius;
    const y = Math.sin(angle) * enemy.radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10, 8, 30, 0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-enemy.radius * 0.8, 0);
  ctx.lineTo(enemy.radius * 0.8, 0);
  ctx.stroke();
  ctx.fillStyle = '#ff5d73';
  ctx.beginPath();
  ctx.arc(enemy.radius * 0.45, -6, 3, 0, Math.PI * 2);
  ctx.arc(enemy.radius * 0.45, 6, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEnemies(ctx, state) {
  for (const enemy of state.enemies) {
    if (enemy.type === 'beetle') drawBeetle(ctx, enemy);
    else drawSpikyBody(ctx, enemy);
    if (enemy.hitFlash > 0) {
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (enemy.maxHealth > 1) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(enemy.x - 16, enemy.y - enemy.radius - 10, 32, 4);
      ctx.fillStyle = '#7dffb0';
      ctx.fillRect(enemy.x - 16, enemy.y - enemy.radius - 10, 32 * (enemy.health / enemy.maxHealth), 4);
    }
  }
}

function drawBullets(ctx, state) {
  for (const bullet of state.bullets) {
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, bullet.radius + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawPollen(ctx, state) {
  for (const pollen of state.pollens) {
    const blink = pollen.life < 2 ? (Math.floor(state.time * 8) % 2 === 0 ? 0.25 : 0.9) : 0.9;
    ctx.globalAlpha = blink;
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath();
    ctx.arc(pollen.x, pollen.y, pollen.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pollen.x - 2, pollen.y - 2, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawParticles(ctx, state) {
  for (const particle of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - particle.age / particle.life);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px system-ui, sans-serif';
  for (const floatText of state.floats) {
    ctx.globalAlpha = Math.max(0, 1 - floatText.age / floatText.life);
    ctx.fillStyle = floatText.color;
    ctx.fillText(floatText.text, floatText.x, floatText.y - floatText.age * 34);
  }
  ctx.globalAlpha = 1;
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.fillStyle = filled ? COLORS.heart : COLORS.heartEmpty;
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-9, -3, -6, -11, 0, -5);
  ctx.bezierCurveTo(6, -11, 9, -3, 0, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, state) {
  // Score, big and centred at the top.
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('S C O R E', VIEW.width / 2, 26);
  ctx.fillStyle = COLORS.scoreGold;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(String(state.score).padStart(6, '0'), VIEW.width / 2, 58);

  // Lives as hearts in the top-left corner.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('LIVES', 20, 26);
  for (let i = 0; i < PLAYER.startLives; i++) {
    drawHeart(ctx, 34 + i * 30, 48, 22, i < state.lives);
  }

  // Wave number in the top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('WAVE', VIEW.width - 20, 26);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(String(state.wave).padStart(2, '0'), VIEW.width - 20, 56);

  // Combo meter under the score.
  if (state.multiplier > 1 && state.comboTimer > 0) {
    const width = 120;
    const fraction = state.comboTimer / 2.5;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`COMBO x${state.multiplier}`, VIEW.width / 2, 82);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(VIEW.width / 2 - width / 2, 88, width, 5);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(VIEW.width / 2 - width / 2, 88, width * fraction, 5);
  }

  // Wave banner across the middle.
  if (state.banner) {
    const fade = state.banner.age < 0.25 ? state.banner.age / 0.25 : state.banner.age > state.banner.life - 0.4 ? (state.banner.life - state.banner.age) / 0.4 : 1;
    ctx.globalAlpha = Math.max(0, Math.min(1, fade));
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.waveClear;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(state.banner.text, VIEW.width / 2, 120);
    ctx.globalAlpha = 1;
  }

  // Mute hint, bottom-left.
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(154, 163, 216, 0.75)';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('M mute   ·   P pause', 20, VIEW.height - 16);
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(7, 10, 30, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.scoreGold;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('LUMEN BLOOM', VIEW.width / 2, 190);
  ctx.fillStyle = '#ff8fb0';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('defend the last light of the night garden', VIEW.width / 2, 228);

  ctx.fillStyle = COLORS.hudText;
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Pests crawl in from the dark to eat the bloom.', VIEW.width / 2, 300);
  ctx.fillText('Fly with WASD or arrows — shoot with the mouse, or Space to auto-aim.', VIEW.width / 2, 326);
  ctx.fillText('Catch golden pollen to feed your combo. Kills close to the bloom pay extra.', VIEW.width / 2, 352);
  ctx.fillText('Lose all 3 lives and the garden fades.', VIEW.width / 2, 378);

  const pulse = 0.6 + 0.4 * Math.sin(state.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = COLORS.waveClear;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('CLICK OR PRESS ENTER TO PLAY', VIEW.width / 2, 452);
  ctx.globalAlpha = 1;

  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('MITES march · DARTERS zigzag · SPLITTERS burst · BEETLES shrug off hits', VIEW.width / 2, 510);
  if (state.best > 0) {
    ctx.fillStyle = COLORS.scoreGold;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`BEST SCORE  ${state.best}`, VIEW.width / 2, 548);
  }
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(7, 10, 30, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.danger;
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText('THE GARDEN FADES', VIEW.width / 2, 200);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 262);
  ctx.fillStyle = COLORS.scoreGold;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(String(state.score), VIEW.width / 2, 330);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`You held the bloom through wave ${state.wave}.`, VIEW.width / 2, 380);
  ctx.fillText(`Best score this session: ${state.best}`, VIEW.width / 2, 412);

  const pulse = 0.6 + 0.4 * Math.sin(state.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = COLORS.waveClear;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', VIEW.width / 2, 486);
  ctx.globalAlpha = 1;
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(7, 10, 30, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, VIEW.height / 2);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Press P to keep playing', VIEW.width / 2, VIEW.height / 2 + 36);
}

export function renderGame(ctx, state) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  drawBackground(ctx, state);
  drawBloom(ctx, state);
  drawPollen(ctx, state);
  drawBullets(ctx, state);
  drawEnemies(ctx, state);
  drawPlayer(ctx, state);
  drawParticles(ctx, state);
  ctx.restore();

  drawHud(ctx, state);
  if (state.phase === 'title') drawTitle(ctx, state);
  if (state.phase === 'gameover') drawGameOver(ctx, state);
  if (state.paused && state.phase === 'playing') drawPaused(ctx);

  if (state.flashRed > 0) {
    ctx.globalAlpha = state.flashRed * 0.5;
    ctx.fillStyle = '#ff2d4d';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.globalAlpha = 1;
  }
}
