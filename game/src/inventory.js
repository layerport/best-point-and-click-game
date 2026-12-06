// inventory.js — the strip at the bottom of the screen: what the player
// carries, which item is picked up in hand, and what each item looks like.
import { ITEM_DEFS } from './config.js';

export const SLOT_SIZE = 64;
export const SLOT_GAP = 12;
export const SLOT_START_X = 24;
export const STRIP_Y = 712;

export function slotRect(index) {
  return {
    x: SLOT_START_X + index * (SLOT_SIZE + SLOT_GAP),
    y: STRIP_Y + 12,
    w: SLOT_SIZE,
    h: SLOT_SIZE,
  };
}

export function itemDef(itemId) {
  return ITEM_DEFS[itemId] || { name: itemId, color: '#cccccc', glyph: 'box' };
}

// Draw one item's glyph inside a slot, in pure canvas shapes — no images.
export function drawItemGlyph(ctx, glyph, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#241a13';
  ctx.lineWidth = 2;
  const s = size;
  if (glyph === 'key') {
    ctx.beginPath();
    ctx.arc(-s * 0.18, 0, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-s * 0.05, -s * 0.06, s * 0.55, s * 0.12);
    ctx.fillRect(s * 0.28, -s * 0.06, s * 0.08, s * 0.28);
    ctx.fillRect(s * 0.42, -s * 0.06, s * 0.08, s * 0.2);
  } else if (glyph === 'letter') {
    ctx.beginPath();
    ctx.rect(-s * 0.32, -s * 0.26, s * 0.64, s * 0.52);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#7a6a4a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, -s * 0.1);
    ctx.lineTo(s * 0.2, -s * 0.1);
    ctx.moveTo(-s * 0.2, s * 0.05);
    ctx.lineTo(s * 0.1, s * 0.05);
    ctx.stroke();
  } else if (glyph === 'glasses') {
    ctx.beginPath();
    ctx.arc(-s * 0.18, 0, s * 0.2, 0, Math.PI * 2);
    ctx.arc(s * 0.18, 0, s * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.38, -s * 0.05);
    ctx.lineTo(-s * 0.55, -s * 0.12);
    ctx.moveTo(s * 0.38, -s * 0.05);
    ctx.lineTo(s * 0.55, -s * 0.12);
    ctx.stroke();
  } else if (glyph === 'can') {
    ctx.beginPath();
    ctx.rect(-s * 0.25, -s * 0.1, s * 0.5, s * 0.42);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.25, -s * 0.05);
    ctx.quadraticCurveTo(s * 0.5, -s * 0.3, s * 0.3, -s * 0.32);
    ctx.stroke();
    ctx.fillRect(-s * 0.1, -s * 0.3, s * 0.2, s * 0.2);
  } else if (glyph === 'flint') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.2);
    ctx.lineTo(-s * 0.1, -s * 0.28);
    ctx.lineTo(s * 0.3, -s * 0.1);
    ctx.lineTo(s * 0.15, s * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (glyph === 'page') {
    ctx.beginPath();
    ctx.rect(-s * 0.28, -s * 0.32, s * 0.56, s * 0.64);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#7a6a4a';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.18, -s * 0.18 + i * s * 0.13);
      ctx.lineTo(s * 0.18, -s * 0.18 + i * s * 0.13);
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.rect(-s * 0.25, -s * 0.25, s * 0.5, s * 0.5);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// Toggle selection: clicking a carried item picks it up, clicking it again
// puts it back down.
// The strip's label: what is in hand, or how many things are carried.
export function stripLabel(state) {
  if (state.selectedItem) {
    return `In hand: ${itemDef(state.selectedItem).name} — click something to use it`;
  }
  const n = state.inventory.length;
  return n === 1 ? '1 object carried' : `${n} objects carried`;
}

export function toggleSelect(state, itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  return state.selectedItem;
}
