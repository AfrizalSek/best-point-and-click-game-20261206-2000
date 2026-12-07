// Drawing only: the world's state in, pixels out. The 1280x720 playfield is scaled to
// fit the window and centred, the margin filled with the backdrop colour. The scene is
// one AI-generated photo (game/assets/scene.jpg, a local file, no network request);
// hotspots, dialogue, inventory and the win panel are drawn over it in code.
//
// The scene is a Javanese coffee stall at dusk: sunset sky, striped awning, wooden
// counter, the vendor Pak Darman, his cat Moka, and three glowing hotspots with labels.

import { BAR, DIALOG, FIELD, FONT, HOTSPOTS, INVENTORY, PALETTE, SCENE, STEAM } from './config.js';

const TAU = Math.PI * 2;

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0, dpr: 1 };
  const fonts = new Map();

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    view.dpr = dpr;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function font(size, bold) {
    const key = `${bold ? '700 ' : ''}${size}`;
    if (!fonts.has(key)) fonts.set(key, `${bold ? '700 ' : ''}${size}px ${FONT}`);
    return fonts.get(key);
  }

  function text(value, x, y, size, color, align, bold) {
    context.font = font(size, bold);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  /** Word-wrap a line to the given width; returns the wrapped lines. */
  function wrap(value, maxWidth, size, bold) {
    context.font = font(size, bold);
    const words = value.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
      const next = current === '' ? word : `${current} ${word}`;
      if (context.measureText(next).width <= maxWidth || current === '') current = next;
      else {
        lines.push(current);
        current = word;
      }
    }
    if (current !== '') lines.push(current);
    return lines;
  }

  function roundRect(x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
    context.closePath();
  }

  function circle(x, y, radius) {
    context.beginPath();
    context.arc(x, y, radius, 0, TAU);
  }

  // ---- the painted scene (AI-generated photo, local file, no network) ----

  const sceneImage = new Image();
  const sceneReady = new Promise((resolve) => {
    sceneImage.onload = resolve;
    sceneImage.onerror = resolve; // never block the game on a missing image
    sceneImage.src = SCENE.src;
  });

  /** The scene photo, 1280x548 across the top; the bottom bar covers the rest. */
  function drawScene(state, time) {
    if (sceneImage.complete && sceneImage.naturalWidth > 0) {
      context.drawImage(sceneImage, 0, 0, SCENE.width, SCENE.height);
    } else {
      context.fillStyle = PALETTE.backdrop;
      context.fillRect(0, 0, FIELD.width, SCENE.height);
    }
    drawSteam(time);
    drawStringLights(time);
    if (state.coffeeGiven) {
      // A contented note above Pak Darman's head: he remembers the favour.
      text('♪', 880, 70, 28, PALETTE.gold, 'center', true);
    }
  }

  /** Animated steam curls rising from the kettle's spout (the photo's steam, alive). */
  function drawSteam(time) {
    for (let i = 0; i < 3; i += 1) {
      const phase = (time * 0.5 + i / 3) % 1;
      const sx = STEAM.x + Math.sin(phase * 5 + i) * 8;
      const sy = STEAM.y - phase * 56;
      context.fillStyle = `rgba(255,255,255,${0.45 * (1 - phase)})`;
      circle(sx, sy, 7 + phase * 8);
      context.fill();
    }
  }

  /** A string of warm bulbs across the top, in front of the awning. */
  function drawStringLights(time) {
    context.strokeStyle = 'rgba(40,24,16,0.9)';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(60, 44);
    context.quadraticCurveTo(640, 108, 1220, 44);
    context.stroke();
    for (let i = 0; i <= 10; i += 1) {
      const t = i / 10;
      const x = 60 + (1220 - 60) * t;
      const y = 44 + (108 - 44) * 2 * t * (1 - t) * 2 * 0.5 + 8;
      const flicker = 0.75 + Math.sin(time * 2 + i * 1.7) * 0.25;
      context.fillStyle = `rgba(255,223,138,${flicker})`;
      circle(x, y + 10, 6);
      context.fill();
    }
  }

  // ---- hotspots, dialogue, inventory, win ----

  function drawHotspots(state, hover, time) {
    for (const hotspot of HOTSPOTS) {
      const isHover = hover !== null && hover.id === hotspot.id;
      const pulse = 0.55 + Math.sin(time * 2.2 + hotspot.x) * 0.25 + (isHover ? 0.35 : 0);
      const glow = context.createRadialGradient(hotspot.x, hotspot.y, 4, hotspot.x, hotspot.y, hotspot.r + 14);
      glow.addColorStop(0, `rgba(255,209,102,${0.5 * pulse})`);
      glow.addColorStop(1, 'rgba(255,209,102,0)');
      context.fillStyle = glow;
      circle(hotspot.x, hotspot.y, hotspot.r + 14);
      context.fill();
      context.strokeStyle = PALETTE.hotspotRing;
      context.globalAlpha = 0.65 + pulse * 0.35;
      context.lineWidth = isHover ? 5 : 3;
      context.setLineDash([10, 8]);
      circle(hotspot.x, hotspot.y, hotspot.r);
      context.stroke();
      context.setLineDash([]);
      context.globalAlpha = 1;
      // The label chip: above the hotspot, except Pak Darman's, which sits below
      // his circle so it never covers the stall's name on the awning.
      context.font = font(20, true);
      const labelWidth = context.measureText(hotspot.label).width + 28;
      const lx = hotspot.x - labelWidth / 2;
      const ly = hotspot.y - hotspot.r - 44;
      context.fillStyle = 'rgba(16,12,28,0.9)';
      roundRect(lx, ly, labelWidth, 32, 16);
      context.fill();
      context.strokeStyle = PALETTE.hotspotGlow;
      context.lineWidth = 2;
      context.stroke();
      text(hotspot.label, hotspot.x, ly + 22, 20, PALETTE.hotspotGlow, 'center', true);
    }
  }

  function drawDialog(state) {
    context.fillStyle = PALETTE.dialogBg;
    roundRect(DIALOG.x, DIALOG.y, DIALOG.width, DIALOG.height, 14);
    context.fill();
    context.strokeStyle = PALETTE.dialogBorder;
    context.lineWidth = 2;
    context.stroke();
    text(`${state.speaker}:`, DIALOG.x + 22, DIALOG.y + 34, 22, PALETTE.gold, 'left', true);
    const lines = wrap(state.line, DIALOG.width - 44, 22, false);
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], DIALOG.x + 22, DIALOG.y + 68 + i * 30, 22, PALETTE.text, 'left');
    }
    const hand = state.inventory.selected;
    if (hand !== null) {
      const item = state.inventory.items.find((entry) => entry.id === hand);
      if (item) text(`Memakai: ${item.name} — ketuk hotspot untuk menggunakannya.`, DIALOG.x + 22, DIALOG.y + DIALOG.height - 16, 17, PALETTE.muted, 'left');
    }
  }

  function drawItemIcon(item, cx, cy, size) {
    const half = size / 2;
    if (item.id === 'koin') {
      context.fillStyle = item.color;
      circle(cx, cy, half - 6);
      context.fill();
      context.strokeStyle = item.dark;
      context.lineWidth = 3;
      context.stroke();
      text('Rp', cx, cy + 7, 22, item.dark, 'center', true);
    } else if (item.id === 'gula') {
      context.fillStyle = item.color;
      context.beginPath();
      context.moveTo(cx, cy - half + 8);
      context.lineTo(cx + half - 8, cy - 4);
      context.lineTo(cx + half - 12, cy + half - 10);
      context.lineTo(cx - half + 12, cy + half - 10);
      context.lineTo(cx - half + 8, cy - 4);
      context.closePath();
      context.fill();
      context.fillStyle = 'rgba(255,255,255,0.35)';
      context.beginPath();
      context.moveTo(cx - 14, cy - 12);
      context.lineTo(cx, cy - half + 10);
      context.lineTo(cx + 6, cy - 6);
      context.closePath();
      context.fill();
    } else if (item.id === 'kopi' || item.id === 'kopiManis') {
      context.fillStyle = '#f5eeda';
      roundRect(cx - half + 8, cy - half + 12, size - 26, size - 30, 8);
      context.fill();
      context.fillStyle = item.color;
      context.fillRect(cx - half + 14, cy - half + 18, size - 38, 12);
      context.strokeStyle = '#f5eeda';
      context.lineWidth = 5;
      context.beginPath();
      context.arc(cx + half - 8, cy + 2, 12, -Math.PI / 2, Math.PI / 2);
      context.stroke();
      if (item.id === 'kopiManis') {
        context.fillStyle = '#fff';
        context.fillRect(cx - 8, cy - half + 2, 16, 12);
      }
      context.strokeStyle = 'rgba(255,255,255,0.7)';
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(cx - 6, cy - half + 2);
      context.quadraticCurveTo(cx - 10, cy - half - 8, cx - 4, cy - half - 12);
      context.stroke();
    } else if (item.id === 'kunci') {
      context.strokeStyle = item.color;
      context.lineWidth = 7;
      context.lineCap = 'round';
      context.beginPath();
      context.arc(cx - 12, cy, 12, 0, TAU);
      context.stroke();
      context.beginPath();
      context.moveTo(cx, cy);
      context.lineTo(cx + half - 4, cy);
      context.stroke();
      context.beginPath();
      context.moveTo(cx + half - 12, cy);
      context.lineTo(cx + half - 12, cy + 12);
      context.moveTo(cx + half - 4, cy);
      context.lineTo(cx + half - 4, cy + 12);
      context.stroke();
    }
  }

  function drawInventory(state) {
    context.fillStyle = PALETTE.dialogBg;
    roundRect(INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height, 14);
    context.fill();
    context.strokeStyle = PALETTE.dialogBorder;
    context.lineWidth = 2;
    context.stroke();
    text('TAS', INVENTORY.x + 20, INVENTORY.y + 30, 18, PALETTE.muted, 'left', true);
    for (let i = 0; i < INVENTORY.slots; i += 1) {
      const sx = INVENTORY.x + 20 + i * (INVENTORY.slot + INVENTORY.gap);
      const sy = INVENTORY.y + 44;
      const item = state.inventory.items[i];
      const selected = item !== undefined && state.inventory.selected === item.id;
      context.fillStyle = PALETTE.slotBg;
      roundRect(sx, sy, INVENTORY.slot, INVENTORY.slot, 10);
      context.fill();
      context.strokeStyle = selected ? PALETTE.slotSelected : PALETTE.slotBorder;
      context.lineWidth = selected ? 4 : 2;
      if (item === undefined) context.setLineDash([6, 6]);
      context.stroke();
      context.setLineDash([]);
      if (item !== undefined) {
        drawItemIcon(item, sx + INVENTORY.slot / 2, sy + INVENTORY.slot / 2 - 8, 62);
        text(item.short, sx + INVENTORY.slot / 2, sy + INVENTORY.slot - 8, 14, PALETTE.text, 'center', true);
      }
    }
  }

  function drawWin(state) {
    context.fillStyle = 'rgba(10,6,20,0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const width = 720;
    const height = 380;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.winBg;
    roundRect(x, y, width, height, 18);
    context.fill();
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 3;
    context.stroke();
    text('☕ Resep Kopi Legendaris!', FIELD.width / 2, y + 66, 34, PALETTE.gold, 'center', true);
    const lines = [
      'Kopi tubruk + gula aren, diseduh dengan sabar —',
      'dan disuguhkan dengan senyum. Itulah rahasia',
      'Warung Kopi Senja yang dicari semua orang.',
      '',
      'Terima kasih sudah bermain!',
    ];
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], FIELD.width / 2, y + 122 + i * 34, 22, PALETTE.text, 'center');
    }
    text('Ketuk di mana saja untuk main lagi', FIELD.width / 2, y + height - 32, 20, PALETTE.gold, 'center', true);
  }

  /** Paint one frame. `time` is seconds; shots pass a fixed time so the frame is identical. */
  function draw(state, hover, time) {
    const dpr = view.dpr;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(dpr * view.scale, 0, 0, dpr * view.scale, dpr * view.x, dpr * view.y);
    drawScene(state, time);
    drawHotspots(state, hover, time);
    // The bottom bar: dialogue on the left, inventory on the right.
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, BAR.top, FIELD.width, FIELD.height - BAR.top);
    drawDialog(state);
    drawInventory(state);
    if (state.won) drawWin(state);
  }

  /** Convert a client point to playfield coordinates, or null when it is outside. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - view.x) / view.scale,
      y: (clientY - rect.top - view.y) / view.scale,
    };
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical, ready: sceneReady };
}
