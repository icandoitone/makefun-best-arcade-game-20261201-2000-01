// Lumen Bloom — tuning constants. One place holds every number that shapes
// how the game feels, so balancing is editing values here, never logic.
export const VIEW = { width: 960, height: 640 };
export const BLOOM = { x: 480, y: 320, radius: 46, petals: 5 };

export const PLAYER = {
  radius: 15,
  speed: 360,
  accel: 2600,
  friction: 6.5,
  fireInterval: 0.14,
  bulletSpeed: 660,
  bulletRadius: 5,
  invulnerableSeconds: 1.6,
  startLives: 3,
};

export const COMBO = {
  windowSeconds: 2.5,
  maxMultiplier: 5,
  pollenBonusSeconds: 0.6,
};

export const CLOSE_CALL = { radius: 150, bonus: 1.5 };

// Enemy table: every pest kind, its look, its speed, its health and its worth.
export const ENEMY_TYPES = {
  mite:     { radius: 13, speed: 58,  health: 1, score: 10, color: '#b388ff', spikes: 8 },
  darter:   { radius: 12, speed: 158, health: 1, score: 25, color: '#ff9f43', spikes: 3 },
  splitter: { radius: 19, speed: 74,  health: 2, score: 30, color: '#ff5da2', spikes: 6 },
  beetle:   { radius: 26, speed: 40,  health: 3, score: 50, color: '#2ee6a8', spikes: 6 },
};

// Which pests may appear from which wave on, and how often each is picked.
export const WAVE_MIX = [
  { fromWave: 1, type: 'mite', weight: 10 },
  { fromWave: 2, type: 'darter', weight: 4 },
  { fromWave: 3, type: 'splitter', weight: 3 },
  { fromWave: 4, type: 'beetle', weight: 2 },
];

export function waveEnemyCount(wave) {
  return 6 + 3 * wave;
}

export function waveSpawnInterval(wave) {
  return Math.max(0.32, 1.05 - 0.07 * wave);
}

export function waveSpeedScale(wave) {
  return 1 + 0.06 * (wave - 1);
}

export const COLORS = {
  backgroundTop: '#141238',
  backgroundBottom: '#070a1e',
  star: '#cdd6ff',
  hudText: '#fdf6d8',
  hudDim: '#9aa3d8',
  scoreGold: '#ffd23f',
  heart: '#ff5d73',
  heartEmpty: '#3a3f66',
  waveClear: '#7dffb0',
  danger: '#ff5d73',
};
