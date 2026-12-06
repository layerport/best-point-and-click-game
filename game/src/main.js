// main.js — the entry point: builds the canvas, wires input to the world,
// and runs the frame loop. Nothing here knows how a puzzle works; it only
// connects the modules that do.
import { CANVAS_WIDTH, CANVAS_HEIGHT, NARRATION, WIN_LINE } from './config.js';
import { createGameState, showDialogue, narrate } from './state.js';
import { render } from './render.js';
import { createInput, updateHover, clearHover, handleClick, handleKeyDown } from './input.js';
import { createAudio, ensureAudio, playSound, setMuted } from './audio.js';
import { createTypewriter, startTyping } from './dialogue.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const state = createGameState();
const input = createInput();
const audio = createAudio();
const typewriter = createTypewriter();

// Expose the live state for automated play-testing and screenshots.
window.__lanternGame = {
  state,
  input,
  audio,
  // Drive one real click at canvas coordinates, as a play-tester would.
  clickAt(x, y) {
    ensureAudio(audio);
    handleClick(canvas, state, input, audio, playSound, typewriter, x, y);
    syncTypewriter();
  },
  dismiss() {
    if (state.dialogue || state.narration) {
      state.dialogue = null;
      state.narration = null;
    }
  },
};

// Keep the typewriter in sync with whatever text is on screen.
let lastText = '';
function syncTypewriter() {
  const text = state.dialogue ? state.dialogue.text : state.narration || '';
  if (text !== lastText) {
    lastText = text;
    if (text) startTyping(typewriter, text);
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const point = canvasPoint(event);
  updateHover(canvas, state, input, point.x, point.y);
});

canvas.addEventListener('mouseleave', () => clearHover(canvas, state));

canvas.addEventListener('click', (event) => {
  ensureAudio(audio);
  const point = canvasPoint(event);
  handleClick(canvas, state, input, audio, playSound, typewriter, point.x, point.y);
  syncTypewriter();
});

document.addEventListener('keydown', (event) => {
  ensureAudio(audio);
  handleKeyDown(event, state, input, audio, playSound, setMuted, typewriter);
  syncTypewriter();
});

// The win: once the lantern burns, Maren speaks and the banner rises.
let winAnnounced = false;
function checkWin() {
  if (state.flags.lanternLit && !winAnnounced) {
    winAnnounced = true;
    state.won = true;
    showDialogue(state, 'Old Maren', WIN_LINE);
    syncTypewriter();
  }
}

function frame(now) {
  syncTypewriter();
  checkWin();
  render(ctx, state, typewriter, now);
  requestAnimationFrame(frame);
}

// Opening narration, then the loop.
narrate(state, NARRATION.intro);
syncTypewriter();
requestAnimationFrame(frame);
