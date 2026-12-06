// state.js — the single source of truth for a play session: flags the NPC
// remembers, the inventory, the dialogue on screen, and the win state.
import { STARTING_ITEMS } from './config.js';

export function createGameState() {
  return {
    // Story flags. Maren's dialogue reads these, so she remembers.
    flags: {
      metMaren: false,
      spectaclesFound: false,
      spectaclesReturned: false,
      flintGiven: false,
      drawerOpened: false,
      noteRead: false,
      oilTaken: false,
      lanternFilled: false,
      lanternLit: false,
      shuttersOpen: false,
      doorKnocked: false,
    },
    // Inventory: array of item ids, in pick-up order.
    inventory: STARTING_ITEMS.map((item) => item.id),
    selectedItem: null,
    // Dialogue currently on screen: { speaker, text } or null.
    dialogue: null,
    // One-line narration shown above the inventory strip.
    narration: null,
    // Hover state, filled by input.js.
    hoveredHotspot: null,
    mouse: { x: 0, y: 0, inside: false },
    // Puzzle feedback: a short-lived toast, e.g. "Wrong use".
    toast: null,
    toastUntil: 0,
    won: false,
    startedAt: Date.now(),
    moves: 0,
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function setFlag(state, flag) {
  state.flags[flag] = true;
}

export function showDialogue(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function clearDialogue(state) {
  state.dialogue = null;
}

export function narrate(state, text) {
  state.narration = text;
  state.dialogue = null;
}

export function showToast(state, text, ms = 2200) {
  state.toast = text;
  state.toastUntil = Date.now() + ms;
}

// How far along the story chain the player is, 0..5, for the progress lamp.
export function storyProgress(state) {
  const f = state.flags;
  let step = 0;
  if (f.metMaren) step = 1;
  if (f.spectaclesReturned) step = 2;
  if (f.flintGiven) step = 3;
  if (f.lanternFilled) step = 4;
  if (f.lanternLit) step = 5;
  return step;
}

// The current story goal, derived from flags so it can never drift.
export function currentObjective(state) {
  const f = state.flags;
  if (f.lanternLit) return 'done';
  if (f.lanternFilled) return 'light';
  if (f.flintGiven) return 'oil';
  if (f.spectaclesReturned) return 'flint';
  if (f.metMaren) return 'spectacles';
  return 'start';
}
