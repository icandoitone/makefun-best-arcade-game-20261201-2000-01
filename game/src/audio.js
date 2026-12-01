// Synthesised sound: every effect is a small WebAudio patch, no audio files.
// The context is created lazily on the first user gesture, so autoplay rules
// never block the game, and M toggles the master gain.

export function createSoundBank() {
  const bank = {
    context: null,
    master: null,
    muted: false,
  };

  function ensureContext() {
    if (bank.context) {
      if (bank.context.state === 'suspended') void bank.context.resume();
      return bank.context;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    bank.context = new AudioContext();
    bank.master = bank.context.createGain();
    bank.master.gain.value = bank.muted ? 0 : 0.32;
    bank.master.connect(bank.context.destination);
    return bank.context;
  }

  function tone({ type = 'sine', from = 440, to = null, duration = 0.12, delay = 0, volume = 1 }) {
    const ctx = ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    if (to !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(bank.master);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  function noise({ duration = 0.15, delay = 0, volume = 0.6, lowpass = 2400 }) {
    const ctx = ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(bank.master);
    source.start(start);
  }

  return {
    unlock() {
      ensureContext();
    },
    toggleMute() {
      bank.muted = !bank.muted;
      if (bank.master) bank.master.gain.value = bank.muted ? 0 : 0.32;
      return bank.muted;
    },
    get muted() {
      return bank.muted;
    },
    shoot() {
      tone({ type: 'square', from: 880, to: 420, duration: 0.07, volume: 0.35 });
    },
    kill() {
      noise({ duration: 0.12, volume: 0.5, lowpass: 1800 });
      tone({ type: 'sine', from: 320, to: 90, duration: 0.16, volume: 0.7 });
    },
    pollen() {
      tone({ type: 'sine', from: 1180, to: 1560, duration: 0.09, volume: 0.5 });
    },
    bite() {
      tone({ type: 'sawtooth', from: 220, to: 55, duration: 0.4, volume: 0.8 });
      noise({ duration: 0.25, volume: 0.4, lowpass: 900 });
    },
    hurt() {
      tone({ type: 'sawtooth', from: 330, to: 70, duration: 0.3, volume: 0.7 });
    },
    waveClear() {
      [523, 659, 784, 1047].forEach((freq, i) =>
        tone({ type: 'triangle', from: freq, duration: 0.16, delay: i * 0.09, volume: 0.55 }),
      );
    },
    waveStart() {
      tone({ type: 'triangle', from: 392, to: 784, duration: 0.22, volume: 0.5 });
    },
    gameOver() {
      [392, 330, 262, 196].forEach((freq, i) =>
        tone({ type: 'triangle', from: freq, duration: 0.3, delay: i * 0.18, volume: 0.55 }),
      );
    },
  };
}
