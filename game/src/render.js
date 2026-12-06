// render.js — the painted scene, drawn fresh every frame with plain canvas
// 2D shapes: the lantern house at dusk, Old Maren, and the inventory strip.
import { CANVAS_WIDTH, CANVAS_HEIGHT, LAYOUT, HOTSPOTS, PALETTE, OBJECTIVES } from './config.js';
import { currentObjective, storyProgress } from './state.js';
import { itemDef, slotRect, drawItemGlyph, stripLabel, SLOT_SIZE, SLOT_GAP, SLOT_START_X } from './inventory.js';
import { hotspotTooltip } from './world.js';
import { typewriterText } from './dialogue.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function woodPanel(ctx, x, y, w, h, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y + (h / 5) * i);
    ctx.lineTo(x + w, y + (h / 5) * i);
    ctx.stroke();
  }
}

function drawWall(ctx, state, now) {
  const grad = ctx.createLinearGradient(0, 0, 0, LAYOUT.floorY);
  grad.addColorStop(0, PALETTE.wall);
  grad.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, LAYOUT.floorY);
  // Stone courses.
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 1;
  for (let y = 70; y < LAYOUT.floorY; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  // Ceiling beams.
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(0, 54, CANVAS_WIDTH, 16);
  ctx.fillRect(0, 300, CANVAS_WIDTH, 10);
  // Portraits of keepers past.
  const portraits = [
    { x: 380, y: 150, w: 90, h: 120, hue: '#6a4a2f' },
    { x: 480, y: 150, w: 90, h: 120, hue: '#4a5a6a' },
  ];
  for (const p of portraits) {
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(p.x - 5, p.y - 5, p.w + 10, p.h + 10);
    ctx.fillStyle = p.hue;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#e8cfa0';
    ctx.beginPath();
    ctx.arc(p.x + p.w / 2, p.y + 42, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.hue;
    ctx.beginPath();
    ctx.moveTo(p.x + 12, p.y + p.h);
    ctx.lineTo(p.x + p.w / 2, p.y + 62);
    ctx.lineTo(p.x + p.w - 12, p.y + p.h);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWindow(ctx, state, now) {
  const lit = state.flags.lanternLit;
  const x = 950, y = 130, w = 270, h = 330;
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
  // Arched top.
  ctx.fillStyle = lit ? '#f7c95c' : PALETTE.seaStorm;
  ctx.beginPath();
  ctx.moveTo(x, y + 60);
  ctx.arc(x + w / 2, y + 60, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  // The sea and the waiting ship.
  ctx.fillStyle = lit ? '#3d5a74' : '#0e1822';
  ctx.fillRect(x, y + 300, w, h - 300);
  ctx.fillStyle = '#dfe8ee';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 320);
  ctx.lineTo(x + 60, y + 300);
  ctx.lineTo(x + 90, y + 320);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(x + 52, y + 272, 6, 30);
  if (lit) {
    const blink = Math.sin(now / 300) > 0;
    ctx.fillStyle = blink ? '#ffe9a8' : '#c9a86a';
    ctx.beginPath();
    ctx.arc(x + 55, y + 268, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(220,235,245,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    const rx = x + 12 + ((i * 37) % (w - 24));
    const ry = y + 20 + ((i * 53 + Math.floor(now / 40)) % 260);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 16);
    ctx.stroke();
  }
  // Mullions.
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 180);
  ctx.lineTo(x + w, y + 180);
  ctx.stroke();
}

function drawShelf(ctx, state) {
  const x = 60, y = 150, w = 250, h = 420;
  woodPanel(ctx, x - 12, y - 12, w + 24, h + 24, PALETTE.wood, '#2c1e12');
  const spineColors = ['#7a2e2e', '#2e4a7a', '#3a6a3a', '#8a6a2a', '#5a3a6a', '#6a4a2f', '#2e6a6a'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 8 + shelf * 102;
    for (let i = 0; i < 9; i++) {
      const bw = 22;
      const bx = x + 8 + i * 26;
      const bh = 78 - ((i * 7) % 18);
      ctx.fillStyle = spineColors[(i + shelf * 3) % spineColors.length];
      ctx.fillRect(bx, sy + 88 - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,235,180,0.75)';
      ctx.fillRect(bx + 3, sy + 96 - bh, bw - 6, 5);
    }
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(x, sy + 88, w, 8);
  }
  // The spectacles, glinting, until the player finds them.
  if (!state.flags.spectaclesFound) {
    const gx = x + 120, gy = y + 300;
    ctx.strokeStyle = '#cfe4f5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(gx, gy, 14, 0, Math.PI * 2);
    ctx.arc(gx + 34, gy, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx + 14, gy - 3);
    ctx.lineTo(gx + 20, gy - 3);
    ctx.stroke();
  }
}

function drawLantern(ctx, state, now) {
  const cx = 640;
  const lit = state.flags.lanternLit;
  const filled = state.flags.lanternFilled;
  // Chain and glow.
  ctx.strokeStyle = '#1a120a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, 70);
  ctx.lineTo(cx, 128);
  ctx.stroke();
  if (lit) {
    const flicker = 0.75 + Math.sin(now / 130) * 0.08 + Math.sin(now / 47) * 0.06;
    const glow = ctx.createRadialGradient(cx, 225, 20, cx, 225, 340 * flicker);
    glow.addColorStop(0, 'rgba(255,190,80,0.55)');
    glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 360, 0, 720, 640);
  }
  // Brass frame.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 80, 128, 160, 14);
  ctx.fillRect(cx - 80, 316, 160, 14);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 80, 142, 12, 174);
  ctx.fillRect(cx + 68, 142, 12, 174);
  ctx.beginPath();
  ctx.moveTo(cx - 80, 128);
  ctx.lineTo(cx, 96);
  ctx.lineTo(cx + 80, 128);
  ctx.closePath();
  ctx.fill();
  // Glass: dark and empty, or amber with oil, or alive with flame.
  ctx.fillStyle = filled ? 'rgba(120,90,40,0.85)' : 'rgba(30,45,60,0.9)';
  ctx.fillRect(cx - 68, 142, 136, 174);
  if (lit) {
    const flick = Math.sin(now / 90) * 6;
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.moveTo(cx, 300);
    ctx.quadraticCurveTo(cx - 34, 250 + flick, cx, 180);
    ctx.quadraticCurveTo(cx + 34, 250 - flick, cx, 300);
    ctx.fill();
    ctx.fillStyle = PALETTE.flameCore;
    ctx.beginPath();
    ctx.moveTo(cx, 296);
    ctx.quadraticCurveTo(cx - 16, 258, cx, 214);
    ctx.quadraticCurveTo(cx + 16, 258, cx, 296);
    ctx.fill();
  }
  // Base and wick.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 14, 316, 28, 16);
}

function drawDoor(ctx) {
  const x = 330, y = 300, w = 120, h = 340;
  woodPanel(ctx, x, y, w, h, '#4a3220', '#241a13');
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(x + 8, y + 12, w - 16, 120);
  ctx.fillRect(x + 8, y + 170, w - 16, 120);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + w - 22, y + 180, 9, 0, Math.PI * 2);
  ctx.fill();
}

function drawDesk(ctx, state) {
  const x = 1000, y = 520, w = 230, h = 120;
  woodPanel(ctx, x, y, w, h, PALETTE.wood, '#241a13');
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(x + 18, y + 16, w - 36, 44);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 38, 6, 0, Math.PI * 2);
  ctx.fill();
  // The oil can sits on the desk once the drawer is opened.
  if (state.flags.drawerOpened && !state.flags.oilTaken) {
    ctx.fillStyle = '#7a6a4a';
    ctx.fillRect(x + 40, y - 34, 44, 34);
    ctx.fillStyle = '#5a4a30';
    ctx.fillRect(x + 52, y - 52, 18, 18);
  }
  // Candles.
  for (const cx of [1020, 1180]) {
    ctx.fillStyle = '#efe6c8';
    ctx.fillRect(cx - 5, 500, 10, 22);
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.arc(cx, 494, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMaren(ctx, state, now) {
  const x = 800, y = 330;
  const bob = Math.sin(now / 900) * 2;
  // Long dress, shawl, grey bun — she reads by silhouette.
  ctx.fillStyle = '#3d2b4a';
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 60);
  ctx.lineTo(x + 110, y + 60);
  ctx.lineTo(x + 122, y + 310);
  ctx.lineTo(x + 8, y + 310);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a5a';
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 58);
  ctx.lineTo(x + 96, y + 58);
  ctx.lineTo(x + 88, y + 130);
  ctx.lineTo(x + 42, y + 130);
  ctx.closePath();
  ctx.fill();
  // Head and grey bun.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x + 65, y + 32 + bob, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8c0b8';
  ctx.beginPath();
  ctx.arc(x + 65, y + 8 + bob, 22, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 65, y - 12 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: she watches the player.
  ctx.fillStyle = '#241a13';
  ctx.beginPath();
  ctx.arc(x + 56, y + 30 + bob, 2.5, 0, Math.PI * 2);
  ctx.arc(x + 74, y + 30 + bob, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Spectacles on her face, once returned.
  if (state.flags.spectaclesReturned) {
    ctx.strokeStyle = '#8fb7d8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 56, y + 30 + bob, 7, 0, Math.PI * 2);
    ctx.arc(x + 74, y + 30 + bob, 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Her small hand lantern.
  ctx.strokeStyle = '#241a13';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 100, y + 120);
  ctx.lineTo(x + 128, y + 150);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + 118, y + 150, 22, 30);
  ctx.fillStyle = PALETTE.flame;
  ctx.beginPath();
  ctx.arc(x + 129, y + 165, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawFloor(ctx) {
  const grad = ctx.createLinearGradient(0, LAYOUT.floorY, 0, LAYOUT.inventoryBar.y);
  grad.addColorStop(0, '#4a3421');
  grad.addColorStop(1, '#2c1e12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, LAYOUT.floorY, CANVAS_WIDTH, LAYOUT.inventoryBar.y - LAYOUT.floorY);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(0, LAYOUT.floorY + 8 + i * 9);
    ctx.lineTo(CANVAS_WIDTH, LAYOUT.floorY + 8 + i * 9);
    ctx.stroke();
  }
  // Rug.
  ctx.fillStyle = '#6a2e2e';
  ctx.fillRect(380, 640, 520, 62);
  ctx.fillStyle = '#8a4a2a';
  ctx.fillRect(410, 652, 460, 38);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(430, 662, 420, 18);
}

function drawTitleBar(ctx, state) {
  ctx.fillStyle = 'rgba(12,8,5,0.92)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, LAYOUT.titleBar.h);
  ctx.fillStyle = '#f0d9a0';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText("The Lantern Keeper's Last Light", 20, 28);
  const objective = OBJECTIVES[currentObjective(state)];
  ctx.fillStyle = '#c9b896';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(objective, 1260, 28);
  // Progress lamps: one lit dot per story beat.
  const progress = storyProgress(state);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < progress ? '#ffb347' : '#4a3a28';
    ctx.beginPath();
    ctx.arc(700 + i * 24, 28, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c9b896';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Progress', 688, 28);
}

function drawInventoryStrip(ctx, state) {
  const bar = LAYOUT.inventoryBar;
  ctx.fillStyle = '#1c130c';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.strokeStyle = '#6a4a2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, bar.y);
  ctx.lineTo(CANVAS_WIDTH, bar.y);
  ctx.stroke();
  state.inventory.forEach((itemId, index) => {
    const rect = slotRect(index);
    const def = itemDef(itemId);
    const selected = state.selectedItem === itemId;
    ctx.fillStyle = selected ? '#6a4a1e' : '#3a2a1a';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffb347' : '#8a6a3a';
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.stroke();
    drawItemGlyph(ctx, def.glyph, rect.x + rect.w / 2, rect.y + rect.h / 2 - 4, 26, def.color);
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(def.name, rect.x + rect.w / 2, rect.y + rect.h - 6);
  });
  // The strip label sits to the right of the last slot, clear of the item
  // names printed inside the slots.
  ctx.fillStyle = '#c9b896';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'left';
  const labelX = SLOT_START_X + state.inventory.length * (SLOT_SIZE + SLOT_GAP) + 16;
  ctx.fillText(stripLabel(state), labelX, bar.y + 46);
  ctx.textAlign = 'right';
  ctx.fillText('Click a hotspot to use it — Tab cycles, Enter uses, M mutes', 1256, bar.y + 80);
}

function drawDialogueBox(ctx, state, tw, now) {
  const box = LAYOUT.dialogueBox;
  const text = state.dialogue
    ? typewriterText(tw, now)
    : state.narration || '';
  if (!state.dialogue && !state.narration) return;
  ctx.fillStyle = 'rgba(20,14,8,0.94)';
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.stroke();
  if (state.dialogue) {
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(state.dialogue.speaker, box.x + 24, box.y + 32);
  }
  ctx.fillStyle = '#f0e6cc';
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, text, box.x + 24, box.y + (state.dialogue ? 64 : 44), box.w - 48, 28);
  ctx.fillStyle = '#c9b896';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click anywhere to continue', box.x + box.w - 20, box.y + box.h - 14);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function drawHover(ctx, state) {
  const spot = state.hoveredHotspot;
  if (!spot) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,179,71,0.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  roundRect(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 12);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(20,14,8,0.9)';
  const label = hotspotTooltip(spot);
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  const lx = Math.min(Math.max(state.mouse.x + 16, 8), CANVAS_WIDTH - w - 8);
  const ly = Math.max(state.mouse.y - 34, 60);
  roundRect(ctx, lx, ly, w, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + 12, ly + 15);
}

function drawToast(ctx, state) {
  if (!state.toast || Date.now() > state.toastUntil) return;
  ctx.font = 'bold 18px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 36;
  ctx.fillStyle = 'rgba(20,14,8,0.92)';
  roundRect(ctx, (CANVAS_WIDTH - w) / 2, 66, w, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#f0d9a0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast, CANVAS_WIDTH / 2, 87);
}

function drawWinBanner(ctx, state) {
  if (!state.won) return;
  ctx.fillStyle = 'rgba(20,12,4,0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is lit.', CANVAS_WIDTH / 2, 330);
  ctx.fillStyle = '#f0d9a0';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('The ship Maren’s Light turns toward home.', CANVAS_WIDTH / 2, 380);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('Thank you for playing — The Lantern Keeper’s Last Light', CANVAS_WIDTH / 2, 430);
}

// A soft dark vignette so the painted scene keeps one focal point: the lantern.
function drawVignette(ctx) {
  const grad = ctx.createRadialGradient(640, 360, 300, 640, 400, 900);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

export function render(ctx, state, tw, now) {
  drawWall(ctx, state, now);
  drawWindow(ctx, state, now);
  drawShelf(ctx, state);
  drawDoor(ctx);
  drawLantern(ctx, state, now);
  drawMaren(ctx, state, now);
  drawDesk(ctx, state);
  drawFloor(ctx);
  drawVignette(ctx);
  drawTitleBar(ctx, state);
  drawHover(ctx, state);
  drawDialogueBox(ctx, state, tw, now);
  drawInventoryStrip(ctx, state);
  drawToast(ctx, state);
  drawWinBanner(ctx, state);
}
