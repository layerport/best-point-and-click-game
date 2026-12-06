# The Lantern Keeper's Last Light

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/layerport/best-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/layerport/best-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point and click adventure game, made for the make.fun bounty
**“Make the best point and click game”**. Rain hammers the lantern house, and a
ship waits offshore for a light that has not burned in twenty years. You are the
new apprentice keeper. Talk to Old Maren, search the dusty bookshelf, and tend
the great lantern — but the house has its own order, and Maren only shares her
flint with someone who helps her first.

## How to play

Open `game/index.html` in a desktop browser, or serve the `game/` folder with
any static HTTP server. Click the room to explore it; click an object in the
inventory strip to pick it up, then click the room to use it. Tab cycles the
hotspots, Enter uses the focused one, Esc puts an item down, M mutes the sound.

The story is a chain, not a combination puzzle: meet Maren, find her
spectacles on the bookshelf, return them to earn her flint striker, take the
oil can from her desk, fill the lantern, and strike the flint to light it.
Maren remembers every step — her lines change with what you have done.

## How it is made

- Vanilla 2D canvas, no libraries and no engine. Every scene is painted in
  code (`game/src/render.js`), every sound is synthesized live with WebAudio
  (`game/src/audio.js`) — no image, audio or font files, and no network
  request of any kind. The contextual cursor changes over every hotspot, and
  the dialogue typewriter keeps the pacing in the player's hands.
- The source is split by job: `config.js` (text and layout), `state.js`
  (session state and flags), `world.js` (the room and hotspots),
  `render.js` (the painted scene), `input.js` (mouse, touch and keyboard),
  `dialogue.js` (Maren's memory and the typewriter), `inventory.js`
  (the strip and its glyphs), `puzzles.js` (the story chain), `audio.js`
  (synthesized sound), and `main.js` (the frame loop that wires them together).
- `main.ts` at the repository root hands the game in: it copies `game/` and
  `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
  `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
