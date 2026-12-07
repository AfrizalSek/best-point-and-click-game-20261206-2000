// The inventory strip: what the player carries, and which item (if any) is picked up
// in the hand, ready to use on a hotspot. Pure data, no drawing — render.js paints it.

import { ITEMS } from './config.js';

/** A fresh inventory: the player arrives carrying a coin and a lump of palm sugar. */
export function createInventory() {
  return {
    items: [ITEMS.koin, ITEMS.gula],
    /** The id of the item currently picked up, or null when the hand is empty. */
    selected: null,
  };
}

export function has(inventory, id) {
  return inventory.items.some((item) => item.id === id);
}

export function add(inventory, id) {
  if (!has(inventory, id)) inventory.items.push(ITEMS[id]);
}

export function remove(inventory, id) {
  inventory.items = inventory.items.filter((item) => item.id !== id);
  if (inventory.selected === id) inventory.selected = null;
}

/** Tap a slot: pick the item up, or put it back down when it is already in hand. */
export function toggleSelect(inventory, id) {
  if (!has(inventory, id)) return;
  inventory.selected = inventory.selected === id ? null : id;
}

export function clearSelection(inventory) {
  inventory.selected = null;
}
