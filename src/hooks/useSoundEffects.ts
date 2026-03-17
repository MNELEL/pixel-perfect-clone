const AudioContext = window.AudioContext || (window as any).webkitAudioContext;

let ctx: AudioContext | null = null;

function getCtx() {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', gain = 0.3) {
  try {
    const c = getCtx();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + duration);
  } catch {}
}

export function playCorrect() {
  playTone(523, 0.15, 'sine', 0.25);
  setTimeout(() => playTone(659, 0.15, 'sine', 0.25), 100);
  setTimeout(() => playTone(784, 0.3, 'sine', 0.3), 200);
}

export function playIncorrect() {
  playTone(300, 0.2, 'square', 0.15);
  setTimeout(() => playTone(200, 0.4, 'square', 0.15), 150);
}

export function playTick() {
  playTone(800, 0.05, 'sine', 0.1);
}

export function playUrgentTick() {
  playTone(1000, 0.08, 'square', 0.15);
}

export function playPlayerJoin() {
  playTone(440, 0.1, 'sine', 0.2);
  setTimeout(() => playTone(554, 0.1, 'sine', 0.2), 80);
  setTimeout(() => playTone(659, 0.15, 'sine', 0.25), 160);
}

export function playGameStart() {
  [523, 659, 784, 1047].forEach((f, i) => {
    setTimeout(() => playTone(f, 0.2, 'sine', 0.25), i * 120);
  });
}

export function playFinish() {
  [784, 659, 784, 1047].forEach((f, i) => {
    setTimeout(() => playTone(f, 0.3, 'triangle', 0.25), i * 200);
  });
}
