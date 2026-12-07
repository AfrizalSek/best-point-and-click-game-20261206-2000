// Pointer and keyboard input. Mouse and touch share one path: a tap is a click, a hover
// is where the pointer rests. Clicks are queued as logical (1280x720) coordinates and
// taken once by the loop, so a press between two frames is never lost or counted twice.
//
// `toLogical` converts a client point to playfield coordinates; the renderer owns the
// scale and offset, so input never guesses them.

export const KEY_RESTART = 1;
export const KEY_DESELECT = 2;

export function createInput(canvas, toLogical) {
  const clicks = [];
  let keys = 0;
  let hover = null;
  let down = null;

  canvas.addEventListener('pointermove', (event) => {
    hover = toLogical(event.clientX, event.clientY);
  });
  canvas.addEventListener('pointerleave', () => {
    hover = null;
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    down = { x: event.clientX, y: event.clientY, at: performance.now() };
    hover = toLogical(event.clientX, event.clientY);
  });
  canvas.addEventListener('pointerup', (event) => {
    if (down === null) return;
    const moved = Math.hypot(event.clientX - down.x, event.clientY - down.y);
    const held = performance.now() - down.at;
    down = null;
    // A short, still press is a click; a drag is not.
    if (moved <= 12 && held <= 600) clicks.push(toLogical(event.clientX, event.clientY));
  });
  canvas.addEventListener('pointercancel', () => {
    down = null;
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape') keys |= KEY_DESELECT;
    else if (event.code === 'KeyR') keys |= KEY_RESTART;
    else return;
    event.preventDefault();
  });
  window.addEventListener('blur', () => {
    down = null;
    hover = null;
  });

  return {
    /** The logical point under the pointer right now, or null when it left the canvas. */
    hover() {
      return hover;
    },
    /** The clicks since the last call, each {x, y} in playfield coordinates. */
    takeClicks() {
      if (clicks.length === 0) return clicks;
      const taken = clicks.slice();
      clicks.length = 0;
      return taken;
    },
    /** The one-shot key presses since the last call, as KEY_* flags. */
    takeKeys() {
      const taken = keys;
      keys = 0;
      return taken;
    },
  };
}
