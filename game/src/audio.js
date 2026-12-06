// audio.js — every sound is synthesized live with WebAudio: no audio files,
// no network, just oscillators, filtered noise, and envelopes.
export function createAudio() {
  return {
    ctx: null,
    master: null,
    ambientNodes: null,
    muted: false,
  };
}

export function ensureAudio(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume().catch(() => {});
    return audio.ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  let ctx;
  try {
    ctx = new AC();
  } catch (err) {
    // No audio device (headless, muted VM): the game plays on silently.
    return null;
  }
  const master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  audio.ctx = ctx;
  audio.master = master;
  startAmbient(audio);
  return ctx;
}

export function setMuted(audio, muted) {
  audio.muted = muted;
  if (audio.master) audio.master.gain.value = muted ? 0 : 0.5;
}

// A low wind bed: looped noise through a slow-breathing low-pass filter,
// plus a soft low sine that swells like the sea.
function startAmbient(audio) {
  const ctx = audio.ctx;
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.03;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  noise.start();
  lfo.start();
  const sea = ctx.createOscillator();
  sea.type = 'sine';
  sea.frequency.value = 55;
  const seaGain = ctx.createGain();
  seaGain.gain.value = 0.02;
  sea.connect(seaGain);
  seaGain.connect(audio.master);
  sea.start();
  audio.ambientNodes = { noise, lfo, sea };
}

function blip(audio, freq, dur, type = 'sine', vol = 0.18, when = 0) {
  if (!audio.ctx) return;
  const ctx = audio.ctx;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

// A soft page-turn rustle: short burst of high-passed noise.
export function playPageTurn(audio) {
  if (!audio.ctx || audio.muted) return;
  const ctx = audio.ctx;
  const len = Math.floor(ctx.sampleRate * 0.18);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 1800;
  const gain = ctx.createGain();
  gain.gain.value = 0.12;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  src.start();
}

// One named sound per game event. The tag comes from puzzles.js / input.js.
export function playSound(audio, tag) {
  if (!audio.ctx || audio.muted) return;
  switch (tag) {
    case 'click':
      blip(audio, 660, 0.08, 'triangle', 0.12);
      break;
    case 'talk':
      blip(audio, 440, 0.12, 'sine', 0.14);
      blip(audio, 554, 0.14, 'sine', 0.12, 0.09);
      break;
    case 'greet':
      blip(audio, 392, 0.18, 'sine', 0.14);
      blip(audio, 494, 0.2, 'sine', 0.12, 0.12);
      break;
    case 'find':
      blip(audio, 523, 0.12, 'triangle', 0.16);
      blip(audio, 784, 0.2, 'triangle', 0.14, 0.1);
      break;
    case 'give':
      blip(audio, 523, 0.15, 'sine', 0.16);
      blip(audio, 659, 0.15, 'sine', 0.16, 0.12);
      blip(audio, 784, 0.3, 'sine', 0.16, 0.24);
      break;
    case 'unlock':
      blip(audio, 220, 0.1, 'square', 0.08);
      blip(audio, 330, 0.16, 'square', 0.08, 0.1);
      break;
    case 'pour':
      blip(audio, 300, 0.3, 'sine', 0.1);
      blip(audio, 240, 0.35, 'sine', 0.1, 0.15);
      break;
    case 'light':
      // A warm major arpeggio, then a low bell for the lit lantern.
      [523, 659, 784, 1047].forEach((f, i) => blip(audio, f, 0.35, 'sine', 0.16, i * 0.11));
      blip(audio, 131, 1.4, 'sine', 0.2, 0.45);
      blip(audio, 196, 1.2, 'sine', 0.12, 0.45);
      break;
    case 'knock':
      blip(audio, 140, 0.12, 'sine', 0.22);
      blip(audio, 140, 0.12, 'sine', 0.22, 0.18);
      break;
    case 'locked':
      blip(audio, 180, 0.1, 'square', 0.07);
      break;
    case 'wrong':
      blip(audio, 196, 0.18, 'sawtooth', 0.06);
      break;
    case 'take':
      blip(audio, 587, 0.12, 'triangle', 0.14);
      break;
    case 'read':
      blip(audio, 880, 0.06, 'triangle', 0.08);
      blip(audio, 740, 0.06, 'triangle', 0.08, 0.07);
      break;
    case 'search':
    case 'look':
    case 'dry':
    case 'done':
    default:
      blip(audio, 520, 0.07, 'triangle', 0.09);
      break;
  }
}
