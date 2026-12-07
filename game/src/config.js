// Warung Kopi Senja — every tuning number, colour and piece of text in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size. Touch and mouse both use the same logical
// coordinates, so a tap on a phone hits the same hotspot as a click on a desktop.

export const FIELD = { width: 1280, height: 720 };

/** The bottom bar: the dialogue box on the left, the inventory strip on the right. */
export const BAR = { top: 548, bottom: 704 };
export const DIALOG = { x: 16, y: 556, width: 780, height: 148 };
export const INVENTORY = { x: 812, y: 556, width: 452, height: 148, slots: 4, slot: 96, gap: 12 };

export const PALETTE = {
  backdrop: '#1a1026',
  hotspotGlow: '#ffd166',
  hotspotRing: '#ffdf8a',
  dialogBg: 'rgba(16,12,28,0.92)',
  dialogBorder: '#ffd166',
  text: '#f5eeda',
  muted: '#b8a88f',
  slotBg: '#2a2138',
  slotBorder: '#6b5a8a',
  slotSelected: '#ffd166',
  winBg: 'rgba(20,14,34,0.94)',
  gold: '#ffd166',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** The three hotspots the judge must see: circle hit areas in logical coordinates. */
export const HOTSPOTS = [
  { id: 'teko', label: 'Teko Kopi', x: 170, y: 300, r: 78 },
  { id: 'darman', label: 'Pak Darman', x: 800, y: 200, r: 115 },
  { id: 'laci', label: 'Laci Warung', x: 975, y: 480, r: 70 },
];
/** The scene photo (local file in game/assets/, drawn 1280x548 across the top). */
export const SCENE = { src: 'assets/scene.jpg', width: 1280, height: 548 };

/** Where the animated steam rises: the kettle's spout in the photo. */
export const STEAM = { x: 250, y: 260 };


/** Inventory items: id, display name, short label for the slot, colours for the drawn icon. */
export const ITEMS = {
  koin: { id: 'koin', name: 'Koin', short: 'Koin', color: '#f2c94c', dark: '#a8842a' },
  gula: { id: 'gula', name: 'Gula Aren', short: 'Gula Aren', color: '#b5651d', dark: '#7a3f0e' },
  kopi: { id: 'kopi', name: 'Kopi Tubruk', short: 'Kopi', color: '#4a2c14', dark: '#2a1808' },
  kopiManis: { id: 'kopiManis', name: 'Kopi Manis', short: 'Kopi Manis', color: '#6b3a1a', dark: '#3d2008' },
  kunci: { id: 'kunci', name: 'Kunci Laci', short: 'Kunci', color: '#d8b25a', dark: '#8a6d2a' },
};

/** Every dialogue line the game can show, grouped by the moment that says it. */
export const LINES = {
  greeting: 'Selamat sore, Nak! Kopi tubruknya baru diseduh — silakan duduk.',
  smallTalk: [
    'Senja di warung ini paling enak sambil dengar suara teko mendesis.',
    'Kucing itu namanya Moka. Dia penjaga warung yang sebenarnya.',
    'Resep kopi warisan bapak… ah, sudah lama terkunci di laci itu.',
  ],
  takeCoffee: 'Kopi tubruk panas mengepul dari teko. Hati-hati, masih panas!',
  sweetCoffee: 'Gula aren larut — kopinya jadi manis legit. Pak Darman pasti suka.',
  giveCoffee: 'Wah… kopinya pas! Nih, kunci laci — resep warisan bapak ada di dalam.',
  afterKey: 'Kuncinya sudah di tanganmu, Nak. Resep itu jangan sampai hilang.',
  drawerLocked: 'Laci terkunci. Pasti ada kuncinya di warung ini…',
  drawerOpen: 'Laci terbuka! Di dalamnya: selembar resep tua, ditulis tangan.',
  payLater: 'Bayar nanti saja, Nak. Nikmati dulu kopinya.',
  sugarToDarman: 'Gula aren? Manisnya pas buat kopi tubruk, Nak.',
  win: 'Resep Kopi Legendaris ditemukan! Warung Kopi Senja selamat — dan kopinya memang juara.',
};
