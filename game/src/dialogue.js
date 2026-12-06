// dialogue.js — what Maren says, chosen from what she remembers, plus the
// typewriter that reveals each line a few characters at a time.
import { MAREN_LINES, NARRATION } from './config.js';
import { setFlag, showDialogue, narrate } from './state.js';

// Pick Maren's line from the flags: she remembers every step of the chain.
export function marenLine(state) {
  const f = state.flags;
  if (f.lanternLit) return MAREN_LINES.lanternLit;
  if (f.flintGiven) return MAREN_LINES.afterFlint;
  if (f.spectaclesReturned) return MAREN_LINES.thanksSpectacles;
  if (f.metMaren) return MAREN_LINES.needSpectacles;
  return MAREN_LINES.first;
}

// Talking to Maren: first meeting sets the flag, returning the spectacles
// is the moment she trusts the player with her flint.
export function talkToMaren(state) {
  const f = state.flags;
  if (!f.metMaren) {
    setFlag(state, 'metMaren');
    showDialogue(state, 'Old Maren', MAREN_LINES.first);
    return 'greet';
  }
  if (f.spectaclesFound && !f.spectaclesReturned) {
    return 'awaitingReturn';
  }
  if (f.lanternLit) {
    showDialogue(state, 'Old Maren', MAREN_LINES.lanternLit);
    return 'lit';
  }
  if (f.flintGiven) {
    showDialogue(state, 'Old Maren', MAREN_LINES.afterFlint);
    return 'afterFlint';
  }
  if (f.spectaclesReturned) {
    showDialogue(state, 'Old Maren', MAREN_LINES.thanksSpectacles);
    return 'thanks';
  }
  showDialogue(state, 'Old Maren', MAREN_LINES.needSpectacles);
  return 'needSpectacles';
}

// Handing Maren her spectacles: she remembers the kindness and pays it back.
export function returnSpectacles(state) {
  setFlag(state, 'spectaclesReturned');
  setFlag(state, 'flintGiven');
  showDialogue(state, 'Old Maren', MAREN_LINES.thanksSpectacles);
  return 'returned';
}

// Maren's short replies when the player pokes at the wrong thing while
// talking to her — she stays in character instead of going silent.
export function marenIdleLine(state) {
  if (state.flags.lanternLit) return MAREN_LINES.lanternLit;
  return MAREN_LINES.idle;
}

// A line of plain narration (no speaker) for examining the room.
export function examine(state, key) {
  narrate(state, NARRATION[key] || NARRATION.wrongUse);
}

// --- Typewriter -----------------------------------------------------------

export function createTypewriter() {
  return { fullText: '', shown: 0, done: true, lastTick: 0 };
}

export function startTyping(tw, text) {
  tw.fullText = text;
  tw.shown = 0;
  tw.done = false;
  tw.lastTick = performance.now();
}

// Advance the reveal; returns the text to draw right now.
export function typewriterText(tw, now) {
  if (tw.done) return tw.fullText;
  const charsPerMs = 0.045;
  const elapsed = now - tw.lastTick;
  tw.shown = Math.min(tw.fullText.length, tw.shown + elapsed * charsPerMs);
  tw.lastTick = now;
  if (tw.shown >= tw.fullText.length) tw.done = true;
  return tw.fullText.slice(0, Math.floor(tw.shown));
}

export function finishTyping(tw) {
  tw.shown = tw.fullText.length;
  tw.done = true;
  return tw.fullText;
}
