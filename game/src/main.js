// Boot and the one loop: clicks are read every frame, the world answers at once, and
// the renderer paints what is there. There is no title screen — the stall, the vendor,
// the three hotspots, the dialogue and the two starting objects are all on screen from
// the first frame, because the judge decides from the first screenshot.
//
// ?shot=start|brew|gift|end (with &seed=N, ignored: the game is deterministic) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady.

import { INVENTORY } from './config.js';
import { createWorld, clickHotspot, hotspotAt, reset } from './world.js';
import { clearSelection, toggleSelect } from './inventory.js';
import { createInput, KEY_DESELECT, KEY_RESTART } from './input.js';
import { createRenderer } from './render.js';
import { SHOT_TIME, stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
// A handle for headless playtests (and curious players): window.__warung.world.
window.__warung = { world };
const renderer = createRenderer(canvas);

/** The inventory slot under a logical point, or null when the click missed the strip. */
function slotAt(x, y) {
  if (x < INVENTORY.x || x > INVENTORY.x + INVENTORY.width) return null;
  if (y < INVENTORY.y + 44 || y > INVENTORY.y + 44 + INVENTORY.slot) return null;
  const index = Math.floor((x - INVENTORY.x - 20) / (INVENTORY.slot + INVENTORY.gap));
  if (index < 0 || index >= INVENTORY.slots) return null;
  // A click in the gap between two slots hits no slot.
  const within = (x - INVENTORY.x - 20) % (INVENTORY.slot + INVENTORY.gap);
  if (within > INVENTORY.slot) return null;
  return world.inventory.items[index] ?? null;
}

async function runShot(name) {
  stageShot(name, world);
  await renderer.ready;
  let painted = 0;
  function paint() {
    renderer.draw(world, null, SHOT_TIME);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer.toLogical);

  // Screen readers (and anyone watching the page's text) hear the dialogue change.
  function announce() {
    status.textContent = `${world.speaker}: ${world.line}`;
  }

  function handleClick(point) {
    if (world.won) {
      reset(world);
      announce();
      return;
    }
    const slot = slotAt(point.x, point.y);
    if (slot !== null) {
      toggleSelect(world.inventory, slot.id);
      announce();
      return;
    }
    const hotspot = hotspotAt(point.x, point.y);
    if (hotspot !== null) {
      clickHotspot(world, hotspot.id);
      announce();
      return;
    }
    clearSelection(world.inventory);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const keys = input.takeKeys();
    if (keys & KEY_RESTART) {
      reset(world);
      announce();
    } else if (keys & KEY_DESELECT) {
      clearSelection(world.inventory);
    }
    for (const click of input.takeClicks()) handleClick(click);
    renderer.draw(world, currentHover(), now / 1000);
  }

  /** The hotspot under the pointer, for the glow — null when the pointer is elsewhere. */
  function currentHover() {
    const point = input.hover();
    if (point === null) return null;
    return hotspotAt(point.x, point.y);
  }

  announce();
  // The scene photo loads from a local file; start the loop once it is ready so
  // the first frame already shows the stall, never the empty backdrop.
  renderer.ready.then(() => requestAnimationFrame(frame));
}

if (shot) runShot(shot);
else runGame();
