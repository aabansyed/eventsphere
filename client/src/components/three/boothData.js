// Showcase ke booth ka layout. Is file mein Three.js nahi hai, isliye 2D fallback bhi ise use karta hai.
export const HEIGHTS = { available: 0.35, reserved: 0.95, booked: 1.75 };
const COLS = 9;
const ROWS = 6;

/** Booth ka fixed (random jaisa) layout. Beech ka column aisle hai. */
export const BOOTHS = Array.from({ length: COLS * ROWS }, (_, i) => {
  const c = i % COLS;
  const r = Math.floor(i / COLS);
  const n = Math.sin(i * 12.9898) * 43758.5453;
  const rnd = n - Math.floor(n);
  return {
    id: i,
    c,
    r,
    aisle: c === 4,
    x: (c - (COLS - 1) / 2) * 1.15,
    z: (r - (ROWS - 1) / 2) * 1.25,
    status: rnd < 0.45 ? 'available' : rnd < 0.75 ? 'reserved' : 'booked',
  };
}).filter((b) => !b.aisle);