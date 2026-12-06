// config.js — every fixed number and line of text for The Lantern Keeper's
// Last Light, kept in one place so the other modules stay logic-only.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// Layout of the painted room, in canvas pixels.
export const LAYOUT = {
  floorY: 640,
  inventoryBar: { x: 0, y: 712, w: 1280, h: 88 },
  dialogueBox: { x: 90, y: 520, w: 1100, h: 170 },
  titleBar: { x: 0, y: 0, w: 1280, h: 54 },
};

// Hotspot hit-boxes. `verb` is the contextual cursor label shown on hover.
export const HOTSPOTS = [
  { id: 'lantern', label: 'Great Lantern', verb: 'Light', x: 560, y: 120, w: 160, h: 210, kind: 'object' },
  { id: 'shelf', label: 'Dusty Bookshelf', verb: 'Search', x: 60, y: 150, w: 250, h: 420, kind: 'object' },
  { id: 'window', label: 'Storm Window', verb: 'Look', x: 950, y: 130, w: 270, h: 330, kind: 'object' },
  { id: 'maren', label: 'Old Maren', verb: 'Talk', x: 800, y: 330, w: 130, h: 310, kind: 'npc' },
  { id: 'desk', label: "Keeper's Desk", verb: 'Open', x: 1000, y: 520, w: 230, h: 120, kind: 'object' },
  { id: 'door', label: 'Oak Door', verb: 'Knock', x: 330, y: 300, w: 120, h: 340, kind: 'object' },
];

// The items the player starts with, so the inventory strip is never empty.
export const STARTING_ITEMS = [
  { id: 'brassKey', name: 'Brass Key', blurb: 'Cold, heavy, and cut for one lock in this house.' },
  { id: 'letter', name: 'Folded Letter', blurb: 'A letter from the harbourmaster, never sent.' },
];

export const ITEM_DEFS = {
  brassKey: { name: 'Brass Key', color: '#d8a93c', glyph: 'key' },
  letter: { name: 'Folded Letter', color: '#efe6c8', glyph: 'letter' },
  spectacles: { name: "Maren's Spectacles", color: '#8fb7d8', glyph: 'glasses' },
  oilCan: { name: 'Oil Can', color: '#7a6a4a', glyph: 'can' },
  flint: { name: 'Flint Striker', color: '#9aa0a8', glyph: 'flint' },
  note: { name: 'Torn Page', color: '#e8d9a0', glyph: 'page' },
};

// Maren's lines. She remembers what the player has done: each line is
// picked by the dialogue module from the flags the player has set.
export const MAREN_LINES = {
  first: "So the new apprentice finally climbs the stair. The storm is coming, child — and the great lantern is dark.",
  needSpectacles: "My eyes are not what they were. My spectacles are somewhere on that dusty shelf, if your young eyes can find them.",
  thanksSpectacles: "Ah — there they are! You have kind hands, apprentice. Take my flint striker. A keeper shares fire with those who help.",
  afterFlint: "The oil can sits on my desk. Fill the lantern, strike the flint, and the light will answer the ships.",
  lanternLit: "There it burns! Look at it, child — the first light I have seen in twenty years. You are a keeper now, truly.",
  idle: "The sea does not wait, and neither does the dark. Tend the lantern.",
};

export const NARRATION = {
  intro: "Rain hammers the lantern house. Somewhere below, a ship waits for a light that has not burned in twenty years.",
  shelfEmpty: "Row after row of waterlogged logbooks. Nothing here but dust and old weather.",
  shelfFound: "Between two swollen logbooks — a pair of round spectacles, still warm from the lamp.",
  deskLocked: "The desk drawer is locked. The brass key in your pocket looks like it was cut for exactly this.",
  deskOpened: "The drawer sighs open. Inside: a torn page, its ink faded but legible.",
  noteRead: "'The flint is kept by the keeper. The keeper keeps her word.' — a note in Maren's hand.",
  oilTaken: "You lift the oil can. It sloshes, half full — enough for one good burn.",
  lanternFilled: "Oil glugs into the great lantern's belly. It smells of fish and old summers.",
  lanternNeedsOil: "The lantern is dry as bone. It needs oil before any spark will matter.",
  lanternLit: "The flint catches. Light floods the room, spills out the window, and reaches across the black water.",
  windowStorm: "Beyond the glass the sea is black and angry. A ship's lamp blinks, far off, waiting for an answer.",
  windowLit: "Through the glass: your light, cutting the storm — and the distant ship turning toward home.",
  doorLocked: "The oak door is barred from the inside. Whatever is out there in the storm can wait.",
  wrongUse: "That does not work here. The house has its own order — listen to it.",
  alreadyDone: "That is already done. The house remembers, even when you forget.",
};

// The player's current goal, shown under the title bar. It changes as the
// story's chain advances, so the player always knows the next story beat.
export const OBJECTIVES = {
  start: 'Find why the great lantern is dark.',
  spectacles: "Find Maren's spectacles on the bookshelf.",
  flint: 'Ask Maren for the flint striker.',
  oil: 'Take the oil can and fill the great lantern.',
  light: 'Strike the flint and light the lantern.',
  done: 'The light is lit. Watch the ship come home.',
};

// Warm lamp-light palette for the painted scene.
export const PALETTE = {
  wall: '#3a2c22',
  wallDark: '#241a13',
  wood: '#5a3d26',
  woodLight: '#7a5636',
  brass: '#d8a93c',
  brassDark: '#9a7420',
  glass: '#1d2f45',
  seaStorm: '#16222e',
  flame: '#ffb347',
  flameCore: '#ffe9a8',
  paper: '#efe6c8',
};

export const WIN_LINE = "The Lantern Keeper's Last Light — the light is lit, and the ship is coming home.";
