// input.js — mouse, touch and keyboard: hover tracking, the contextual
// cursor that answers at once, and Tab/Enter keyboard play.
import { hotspotAt, inventorySlotAt } from './world.js';
import { HOTSPOTS } from './config.js';
import { toggleSelect } from './inventory.js';
import { clickHotspot, useItemOn, readLetter, readNote } from './puzzles.js';
import { talkToMaren, finishTyping } from './dialogue.js';
import { showToast, clearDialogue } from './state.js';

export function createInput() {
  return { hoveredIndex: -1, tabIndex: -1 };
}

// The cursor answers the hover at once: a hand over what works, a speech
// bubble over Maren, a grab when an item is in hand, plain elsewhere.
export function cursorFor(state, spot) {
  if (state.selectedItem) return 'copy';
  if (!spot) return 'default';
  if (spot.kind === 'npc') return 'help';
  return 'pointer';
}

export function updateHover(canvas, state, input, x, y) {
  state.mouse.x = x;
  state.mouse.y = y;
  state.mouse.inside = true;
  const spot = hotspotAt(x, y);
  state.hoveredHotspot = spot;
  canvas.style.cursor = cursorFor(state, spot);
}

export function clearHover(canvas, state) {
  state.mouse.inside = false;
  state.hoveredHotspot = null;
  canvas.style.cursor = 'default';
}

// One click. Dialogue on screen eats the click first (finish typing, then
// dismiss); otherwise an inventory slot toggles, or a hotspot is used.
export function handleClick(canvas, state, input, audio, playSound, tw, x, y) {
  if (state.dialogue || state.narration) {
    if (tw && !tw.done) {
      finishTyping(tw);
      return 'typing';
    }
    clearDialogue(state);
    state.narration = null;
    return 'dismiss';
  }
  const slot = inventorySlotAt(x, y, state.inventory.length);
  if (slot >= 0) {
    const itemId = state.inventory[slot];
    if (itemId === 'letter') {
      readLetter(state);
      playSound(audio, 'read');
      return 'read';
    }
    if (itemId === 'note') {
      readNote(state);
      playSound(audio, 'read');
      return 'read';
    }
    toggleSelect(state, itemId);
    playSound(audio, 'click');
    return 'select';
  }
  const spot = hotspotAt(x, y);
  if (!spot) return 'none';
  if (state.selectedItem) {
    const tag = useItemOn(state, state.selectedItem, spot.id);
    state.selectedItem = null;
    playSound(audio, tag);
    return tag;
  }
  if (spot.id === 'maren') {
    const tag = talkToMaren(state);
    playSound(audio, tag === 'greet' ? 'greet' : 'talk');
    return tag;
  }
  const tag = clickHotspot(state, spot.id);
  playSound(audio, tag);
  return tag;
}

// Keyboard play: Tab cycles the hotspots, Enter uses the focused one,
// Escape puts down the item in hand, M toggles mute, H shows the story beats.
export function handleKeyDown(event, state, input, audio, playSound, setMuted, tw) {
  const key = event.key;
  if (key === 'Escape') {
    state.selectedItem = null;
    clearDialogue(state);
    state.narration = null;
    return 'escape';
  }
  if (key === 'm' || key === 'M') {
    setMuted(audio, !audio.muted);
    showToast(state, audio.muted ? 'Sound off' : 'Sound on');
    return 'mute';
  }
  if (key === 'Tab') {
    event.preventDefault();
    input.tabIndex = (input.tabIndex + 1) % HOTSPOTS.length;
    const spot = HOTSPOTS[input.tabIndex];
    state.hoveredHotspot = spot;
    state.mouse.x = spot.x + spot.w / 2;
    state.mouse.y = spot.y + spot.h / 2;
    return 'tab';
  }
  if (key === 'Enter') {
    const spot = input.tabIndex >= 0 ? HOTSPOTS[input.tabIndex] : state.hoveredHotspot;
    if (!spot) return 'none';
    if (state.selectedItem) {
      const tag = useItemOn(state, state.selectedItem, spot.id);
      state.selectedItem = null;
      playSound(audio, tag);
      return tag;
    }
    if (spot.id === 'maren') {
      const tag = talkToMaren(state);
      playSound(audio, tag === 'greet' ? 'greet' : 'talk');
      return tag;
    }
    const tag = clickHotspot(state, spot.id);
    playSound(audio, tag);
    return tag;
  }
  return 'none';
}
