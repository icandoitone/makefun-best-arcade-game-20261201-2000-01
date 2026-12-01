// Lumen Bloom — boot and frame loop. Sets the canvas to the game's logical
// size, wires input and sound, and steps the game at a fixed cap so a slow
// frame never teleports the drone.

import { VIEW } from './config.js';
import { createSoundBank } from './audio.js';
import { createGame, startGame, updateGame } from './game.js';
import { clearPresses, consumePress, createInput } from './input.js';
import { renderGame } from './render.js';
import { applyShotMode } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

canvas.width = VIEW.width;
canvas.height = VIEW.height;

const sounds = createSoundBank();
const state = createGame(sounds);
const input = createInput(canvas);
// Exposed for local play-testing and debugging only; the game never reads it.
window.__lumenBloom = state;

// A screenshot scene (`?shot=start|play|end`) is one frozen frame.
const frozen = applyShotMode(state, new URLSearchParams(window.location.search));

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function announceStatus() {
  if (!statusLine) return;
  if (state.phase === 'title') statusLine.textContent = 'Lumen Bloom. Press Enter to play.';
  else if (state.phase === 'gameover') statusLine.textContent = `Game over. Final score ${state.score}. Press R to play again.`;
  else statusLine.textContent = `Score ${state.score}. Wave ${state.wave}. Lives ${state.lives}.`;
}

function handlePhaseKeys() {
  if (consumePress(input, 'm') || consumePress(input, 'M')) sounds.toggleMute();
  if (state.phase === 'title') {
    if (consumePress(input, 'Enter') || consumePress(input, 'click') || consumePress(input, ' ')) {
      sounds.unlock();
      startGame(state);
      announceStatus();
    }
  } else if (state.phase === 'gameover') {
    if (consumePress(input, 'r') || consumePress(input, 'R') || consumePress(input, 'Enter') || consumePress(input, 'click')) {
      sounds.unlock();
      startGame(state);
      announceStatus();
    }
  } else if (state.phase === 'playing') {
    if (consumePress(input, 'p') || consumePress(input, 'P')) state.paused = !state.paused;
    if (consumePress(input, 'click') || consumePress(input, ' ')) sounds.unlock();
  }
  clearPresses(input);
}

let lastTime = performance.now();
let statusTimer = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  handlePhaseKeys();
  if (!frozen) updateGame(state, input, dt);
  renderGame(ctx, state);
  statusTimer += dt;
  if (statusTimer > 1) {
    statusTimer = 0;
    announceStatus();
  }
}

announceStatus();
requestAnimationFrame(frame);
