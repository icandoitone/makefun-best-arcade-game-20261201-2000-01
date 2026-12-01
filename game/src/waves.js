// Waves: what comes, and when. Each wave is a shuffled queue of pests dealt
// out on a timer; a wave is won when the queue is empty and the garden is clear.

import { WAVE_MIX, waveEnemyCount, waveSpawnInterval } from './config.js';
import { createSeededRandom, pickWeighted } from './random.js';

export function buildWaveQueue(wave, seed) {
  const rng = createSeededRandom(seed);
  const mix = WAVE_MIX.filter((entry) => entry.fromWave <= wave);
  const count = waveEnemyCount(wave);
  const queue = [];
  for (let i = 0; i < count; i++) queue.push(pickWeighted(rng, mix).type);
  // Shuffle so the same kind never marches in twice in a row for long.
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  return queue;
}

export function waveBannerText(wave) {
  const debuts = WAVE_MIX.filter((entry) => entry.fromWave === wave).map((entry) => entry.type);
  if (wave === 1) return 'WAVE 1 — THE MITES COME';
  if (debuts.length > 0) return `WAVE ${wave} — NEW PEST: ${debuts[0].toUpperCase()}S!`;
  return `WAVE ${wave}`;
}

export function startWave(state, wave) {
  state.wave = wave;
  state.spawnQueue = buildWaveQueue(wave, state.seed + wave * 7919);
  state.spawnTimer = 0.6;
  state.spawnInterval = waveSpawnInterval(wave);
  state.banner = { text: waveBannerText(wave), age: 0, life: 2.4 };
  state.sounds.waveStart();
}

export function updateSpawning(state, dt, spawnEnemy) {
  if (state.spawnQueue.length === 0) return;
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    const type = state.spawnQueue.shift();
    spawnEnemy(state, type, Math.random);
    state.spawnTimer = state.spawnInterval * (0.75 + Math.random() * 0.5);
  }
}
