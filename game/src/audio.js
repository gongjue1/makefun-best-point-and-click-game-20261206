// Gull Rock: The Last Light — a few soft WebAudio blips. Sound is garnish:
// it starts only after a real gesture, never blocks, and never affects the
// screenshots, which are silent renders.
let audioContext = null;

function context() {
  if (audioContext) return audioContext;
  try {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    audioContext = new AC();
    return audioContext;
  } catch {
    return null;
  }
}

function blip(frequency, seconds, type = 'sine', volume = 0.05) {
  const ctx = context();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  } catch {
    // Sound never breaks the game.
  }
}

export function playClick() {
  blip(660, 0.07, 'triangle', 0.04);
}

export function playPickup() {
  blip(523, 0.09, 'sine', 0.05);
  setTimeout(() => blip(784, 0.12, 'sine', 0.05), 70);
}

export function playSuccess() {
  [523, 659, 784, 1047].forEach((freq, i) => {
    setTimeout(() => blip(freq, 0.16, 'sine', 0.05), i * 90);
  });
}
