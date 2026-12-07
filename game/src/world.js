// The world: one painted scene, three hotspots, one short chain puzzle, and an NPC who
// remembers what the player did. No drawing here — only state and the rules for a click.
//
// The chain: take coffee from the kettle → hand it to Pak Darman → he remembers the favour
// and hands over the drawer key → unlock the drawer → the legendary recipe, and the win.
// Nothing can fail: a wrong use still gets an instant, in-character answer (criterion 3).

import { HOTSPOTS, LINES } from './config.js';
import { add, clearSelection, createInventory, has, remove } from './inventory.js';

export function createWorld() {
  return {
    inventory: createInventory(),
    /** The dialogue line on screen right now. */
    speaker: 'Pak Darman',
    line: LINES.greeting,
    /** The vendor's mood changes once the player has given him coffee. */
    coffeeGiven: false,
    /** The drawer under the counter: locked until the key opens it. */
    drawerOpen: false,
    /** The win panel shows once the recipe is found. */
    won: false,
    /** Which small-talk line the vendor says next. */
    talkIndex: 0,
    /** Whether the kettle already holds sweetened coffee (sugar added first). */
    sweetened: false,
  };
}

export function reset(world) {
  const fresh = createWorld();
  world.inventory = fresh.inventory;
  world.speaker = fresh.speaker;
  world.line = fresh.line;
  world.coffeeGiven = false;
  world.drawerOpen = false;
  world.won = false;
  world.talkIndex = 0;
  world.sweetened = false;
}

function say(world, speaker, line) {
  world.speaker = speaker;
  world.line = line;
}

/** The hotspot whose circle holds the logical point, or null for empty scene. */
export function hotspotAt(x, y) {
  for (const hotspot of HOTSPOTS) {
    const dx = x - hotspot.x;
    const dy = y - hotspot.y;
    if (dx * dx + dy * dy <= hotspot.r * hotspot.r) return hotspot;
  }
  return null;
}

function coffeeId(world) {
  return has(world.inventory, 'kopiManis') ? 'kopiManis' : 'kopi';
}

function useOnDarman(world) {
  const hand = world.inventory.selected;
  if (hand === 'kopi' || hand === 'kopiManis') {
    remove(world.inventory, hand);
    world.coffeeGiven = true;
    add(world.inventory, 'kunci');
    say(world, 'Pak Darman', LINES.giveCoffee);
    return;
  }
  if (hand === 'koin') {
    say(world, 'Pak Darman', LINES.payLater);
    return;
  }
  if (hand === 'gula') {
    say(world, 'Pak Darman', LINES.sugarToDarman);
    return;
  }
  // Empty hand: talk. He remembers the coffee favour once it happened.
  if (world.coffeeGiven) {
    say(world, 'Pak Darman', LINES.afterKey);
    return;
  }
  const lines = LINES.smallTalk;
  say(world, 'Pak Darman', lines[world.talkIndex % lines.length]);
  world.talkIndex += 1;
}

function useOnTeko(world) {
  const hand = world.inventory.selected;
  if (hand === 'gula' && !world.sweetened) {
    remove(world.inventory, 'gula');
    world.sweetened = true;
    add(world.inventory, 'kopiManis');
    say(world, 'Kamu', LINES.sweetCoffee);
    return;
  }
  if (hand !== null) {
    say(world, 'Kamu', 'Itu tidak bisa dipakai di teko.');
    return;
  }
  if (has(world.inventory, 'kopi') || has(world.inventory, 'kopiManis')) {
    say(world, 'Kamu', 'Kopinya sudah di tanganmu. Tinggal disuguhkan.');
    return;
  }
  add(world.inventory, world.sweetened ? 'kopiManis' : 'kopi');
  say(world, 'Kamu', LINES.takeCoffee);
}

function useOnLaci(world) {
  if (world.drawerOpen) {
    say(world, 'Kamu', 'Laci sudah terbuka. Resepnya ada di tanganmu.');
    return;
  }
  if (world.inventory.selected === 'kunci') {
    remove(world.inventory, 'kunci');
    world.drawerOpen = true;
    world.won = true;
    say(world, 'Kamu', LINES.drawerOpen);
    return;
  }
  say(world, 'Kamu', LINES.drawerLocked);
}

/**
 * The player clicked a hotspot. Applies the puzzle rules, sets the dialogue line, and
 * returns true when the click did something (so the renderer can flash the hotspot).
 */
export function clickHotspot(world, hotspotId) {
  if (world.won) return false;
  if (hotspotId === 'teko') useOnTeko(world);
  else if (hotspotId === 'darman') useOnDarman(world);
  else if (hotspotId === 'laci') useOnLaci(world);
  else return false;
  clearSelection(world.inventory);
  return true;
}

/** The name of the item in hand, for the "using X on Y" hint line. */
export function handName(world) {
  const id = world.inventory.selected;
  if (id === null) return null;
  const item = world.inventory.items.find((entry) => entry.id === id);
  return item ? item.name : null;
}
