// world.js — the room itself: what is where, what each hotspot means, and
// which hotspot (if any) a point on the canvas is over.
import { HOTSPOTS } from './config.js';

export function hotspotAt(x, y) {
  // Later hotspots are drawn on top, so the last match wins.
  let found = null;
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      found = spot;
    }
  }
  return found;
}

// A hotspot's label for the tooltip, with its verb in front: "Talk — Old Maren".
export function hotspotTooltip(spot) {
  return `${spot.verb} — ${spot.label}`;
}

export function hotspotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id) || null;
}

// Inventory slot geometry, matching the strip render.js draws.
export function inventorySlotAt(x, y, count) {
  const barY = 712;
  const slotSize = 64;
  const gap = 12;
  const startX = 24;
  if (y < barY + 12 || y > barY + 12 + slotSize) return -1;
  const slot = Math.floor((x - startX) / (slotSize + gap));
  if (slot < 0 || slot >= count) return -1;
  const slotX = startX + slot * (slotSize + gap);
  if (x < slotX || x > slotX + slotSize) return -1;
  return slot;
}

// The six story beats, in order, for the walkthrough the help key shows.
export const STORY_BEATS = [
  { id: 'meet', text: 'Talk to Old Maren by the desk.' },
  { id: 'spectacles', text: 'Search the dusty bookshelf for her spectacles.' },
  { id: 'return', text: 'Give the spectacles back to Maren — she will share her flint.' },
  { id: 'oil', text: 'Take the oil can from the desk and fill the great lantern.' },
  { id: 'light', text: 'Strike the flint on the lantern to light it.' },
  { id: 'home', text: 'Open the storm shutters and watch the ship come home.' },
];

// The room's painted props, as data the renderer reads — no magic numbers
// scattered through the drawing code.
export const ROOM_PROPS = {
  rug: { x: 380, y: 640, w: 520, h: 62 },
  rugInner: { x: 410, y: 652, w: 460, h: 38 },
  beams: [
    { x: 0, y: 96, w: 1280, h: 14 },
    { x: 0, y: 300, w: 1280, h: 10 },
  ],
  portraits: [
    { x: 380, y: 150, w: 90, h: 120, hue: '#6a4a2f' },
    { x: 480, y: 150, w: 90, h: 120, hue: '#4a5a6a' },
  ],
  candles: [
    { x: 1020, y: 500 },
    { x: 1180, y: 500 },
  ],
};
