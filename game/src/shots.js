// The screenshot scenes behind ?shot=start|brew|gift|end. Each one plays the real rules
// forward from a fresh world by calling the same click functions a player would, so the
// frame is what real play looks like and the same name always gives the same frame.
//
//   start — the opening: greeting, two objects in the bag, all three hotspots glowing.
//   brew  — after taking coffee from the kettle.
//   gift  — after handing the coffee to Pak Darman, who gives the drawer key.
//   end   — the drawer open, the legendary recipe found, the win panel up.

import { clickHotspot, reset } from './world.js';

/** The fixed clock the shots paint with, so steam and glow never vary between runs. */
export const SHOT_TIME = 1.0;

export function stageShot(name, world) {
  reset(world);
  if (name === 'brew' || name === 'gift' || name === 'end') {
    clickHotspot(world, 'teko');
  }
  if (name === 'gift' || name === 'end') {
    world.inventory.selected = 'kopi';
    clickHotspot(world, 'darman');
  }
  if (name === 'end') {
    world.inventory.selected = 'kunci';
    clickHotspot(world, 'laci');
  }
  return { time: SHOT_TIME };
}
