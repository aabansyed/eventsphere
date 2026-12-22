// Seats aur ticket price ke rules — poori app yahin se padhti hai.

export const MAX_SEATS = 1000; // Ek room / hall ki zyada se zyada seats
export const MIN_EXHIBITION_SEATS = 50; // Exhibition form ki kam se kam seats
export const DEFAULT_SEATS = 500;
export const WALLET_START = 1000; // Demo wallet (USD). Asli payment gateway nahi hai.

export const isValidSeats = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= MAX_SEATS;
};

// Hamesha 1 aur MAX_SEATS ke beech
export const clampSeats = (value) => Math.min(MAX_SEATS, Math.max(1, Math.floor(Number(value)) || DEFAULT_SEATS));

// "$149 Delegate Pass" -> 149, "Complimentary Trade Pass" -> 0
export const getPrice = (expo) => {
  // Backend se aane wale events mein number `price` hota hai
  if (typeof expo?.price === 'number') return expo.price;
  const match = String(expo?.ticketPrice || '').match(/\$\s*([\d,]+(\.\d+)?)/);
  return match ? Number(match[1].replace(/,/g, '')) : 0;
};

export const priceStatus = (expo) => (getPrice(expo) > 0 ? `Paid · $${getPrice(expo)}` : 'Free');