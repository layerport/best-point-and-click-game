// puzzles.js — the story's chain of puzzles. Nothing is solved by mashing
// items together: each step needs the story beat before it, and Maren only
// shares her flint after the player helps her first.
import { addItem, removeItem, setFlag, showDialogue, narrate, showToast, hasItem } from './state.js';
import { NARRATION, MAREN_LINES } from './config.js';
import { returnSpectacles } from './dialogue.js';

// Using an inventory item on a hotspot. Returns a tag for the sound to play.
export function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  state.moves += 1;

  if (hotspotId === 'maren' && itemId === 'spectacles' && f.spectaclesFound && !f.spectaclesReturned) {
    removeItem(state, 'spectacles');
    addItem(state, 'flint');
    returnSpectacles(state);
    return 'give';
  }
  if (hotspotId === 'desk' && itemId === 'brassKey' && !f.drawerOpened) {
    setFlag(state, 'drawerOpened');
    addItem(state, 'note');
    narrate(state, NARRATION.deskOpened);
    return 'unlock';
  }
  if (hotspotId === 'lantern' && itemId === 'oilCan' && !f.lanternFilled) {
    if (!hasItem(state, 'oilCan')) {
      narrate(state, NARRATION.wrongUse);
      return 'wrong';
    }
    removeItem(state, 'oilCan');
    setFlag(state, 'lanternFilled');
    narrate(state, NARRATION.lanternFilled);
    return 'pour';
  }
  if (hotspotId === 'lantern' && itemId === 'flint') {
    if (!hasItem(state, 'flint')) {
      narrate(state, NARRATION.wrongUse);
      return 'wrong';
    }
    if (!f.lanternFilled) {
      narrate(state, NARRATION.lanternNeedsOil);
      return 'dry';
    }
    if (!f.lanternLit) {
      setFlag(state, 'lanternLit');
      setFlag(state, 'shuttersOpen');
      narrate(state, NARRATION.lanternLit);
      return 'light';
    }
    narrate(state, NARRATION.alreadyDone);
    return 'done';
  }
  if (hotspotId === 'shelf' && itemId === 'letter') {
    narrate(state, NARRATION.shelfEmpty);
    return 'wrong';
  }
  narrate(state, NARRATION.wrongUse);
  showToast(state, 'That does not work here.');
  return 'wrong';
}

// Clicking a hotspot with empty hands. Returns a tag for the sound to play.
export function clickHotspot(state, hotspotId) {
  const f = state.flags;
  state.moves += 1;

  if (hotspotId === 'maren') return 'talk';
  if (hotspotId === 'shelf') {
    if (!f.spectaclesFound) {
      if (!f.metMaren) {
        narrate(state, NARRATION.shelfEmpty);
        return 'search';
      }
      setFlag(state, 'spectaclesFound');
      addItem(state, 'spectacles');
      narrate(state, NARRATION.shelfFound);
      return 'find';
    }
    narrate(state, NARRATION.shelfEmpty);
    return 'search';
  }
  if (hotspotId === 'desk') {
    if (!f.drawerOpened) {
      narrate(state, NARRATION.deskLocked);
      return 'locked';
    }
    if (!f.oilTaken) {
      setFlag(state, 'oilTaken');
      addItem(state, 'oilCan');
      narrate(state, NARRATION.oilTaken);
      return 'take';
    }
    if (!f.noteRead) {
      setFlag(state, 'noteRead');
      showDialogue(state, 'Torn Page', NARRATION.noteRead);
      return 'read';
    }
    narrate(state, NARRATION.alreadyDone);
    return 'done';
  }
  if (hotspotId === 'lantern') {
    if (f.lanternLit) {
      narrate(state, NARRATION.windowLit);
      return 'lit';
    }
    if (f.lanternFilled) {
      narrate(state, NARRATION.lanternNeedsOil);
      return 'dry';
    }
    narrate(state, NARRATION.lanternNeedsOil);
    return 'dry';
  }
  if (hotspotId === 'window') {
    narrate(state, f.lanternLit ? NARRATION.windowLit : NARRATION.windowStorm);
    return 'look';
  }
  if (hotspotId === 'door') {
    if (!f.doorKnocked) {
      setFlag(state, 'doorKnocked');
      narrate(state, NARRATION.doorLocked);
      return 'knock';
    }
    narrate(state, NARRATION.doorLocked);
    return 'knock';
  }
  return 'none';
}

// Reading the torn page found in the desk drawer.
export function readNote(state) {
  if (!state.flags.noteRead) setFlag(state, 'noteRead');
  showDialogue(state, 'Torn Page', NARRATION.noteRead);
  return 'read';
}

// Reading the folded letter from the starting inventory.
export function readLetter(state) {
  showDialogue(
    state,
    'Folded Letter',
    '"Harbourmaster to the keeper: the ship Maren’s Light sails tonight, storm or no storm. Light the lantern, or she is lost."'
  );
  return 'read';
}
