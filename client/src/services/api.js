/**
 * Modular Frontend API Service Layer for EventSphere Management.
 *
 * NOTE FOR BACKEND INTEGRATION:
 * This project uses frontend mock implementations per project requirements.
 * Teammates implementing Node.js / Express.js / MongoDB endpoints can replace
 * the simulated promises below with `fetch(`${API_BASE_URL}/...`)` calls
 * without modifying UI components.
 */

import {
  ANALYTICS_DATA,
  INITIAL_APPLICATIONS,
  INITIAL_BOOTHS,
  INITIAL_EXHIBITORS,
  INITIAL_EXPOS,
  INITIAL_SESSIONS,
} from '../data/mockData';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const simulateNetwork = (data, delayMs = 120) =>
  new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), delayMs);
  });

export const exposApi = {
  // Backend target: GET /api/expos
  getAll: () => simulateNetwork(INITIAL_EXPOS),
  // Backend target: POST /api/expos
  create: (payload) => simulateNetwork({ id: `expo-${Date.now()}`, ...payload }),
  // Backend target: PUT /api/expos/:id
  update: (id, payload) => simulateNetwork({ id, ...payload }),
  // Backend target: DELETE /api/expos/:id
  remove: (id) => simulateNetwork({ deleted: true, id }),
};

export const exhibitorsApi = {
  // Backend target: GET /api/exhibitors
  getAll: () => simulateNetwork(INITIAL_EXHIBITORS),
  // Backend target: POST /api/exhibitors/inquire
  sendMessage: (exhibitorId, messagePayload) =>
    simulateNetwork({ ok: true, exhibitorId, sentAt: new Date().toISOString(), ...messagePayload }),
};

export const boothsApi = {
  // Backend target: GET /api/booths
  getAll: () => simulateNetwork(INITIAL_BOOTHS),
  // Backend target: PATCH /api/booths/:id/reserve
  reserve: (boothId, companyName) =>
    simulateNetwork({ ok: true, boothId, status: 'Reserved', exhibitorName: companyName }),
};

export const sessionsApi = {
  // Backend target: GET /api/sessions
  getAll: () => simulateNetwork(INITIAL_SESSIONS),
  // Backend target: POST /api/sessions
  create: (payload) => simulateNetwork({ id: `ses-${Date.now()}`, ...payload }),
};

export const applicationsApi = {
  // Backend target: GET /api/applications
  getAll: () => simulateNetwork(INITIAL_APPLICATIONS),
  // Backend target: PATCH /api/applications/:id
  updateStatus: (id, status) => simulateNetwork({ ok: true, id, status }),
};

export const analyticsApi = {
  // Backend target: GET /api/analytics/overview
  getOverview: () => simulateNetwork(ANALYTICS_DATA),
};

export const contactApi = {
  // POST /api/contact (server/src/routes/contact.js)
  submit: async (payload) => {
    // Server band ho to bhi lead save ho jaye, bas email nahi jayegi
    const offline = () => ({ ok: true, emailSent: false, ticketId: `TKT-${Math.floor(100000 + Math.random() * 900000)}` });
    try {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      });
      if (res.status === 400 || res.status === 413 || res.status === 429) {
        const data = await res.json().catch(() => ({}));
        return { ok: false, error: data.message || 'Your message could not be sent. Please try again later.' };
      }
      if (!res.ok) return offline();
      const data = await res.json();
      return { ok: true, ticketId: data.ticketId, emailSent: Boolean(data.emailSent) };
    } catch {
      return offline();
    }
  },
};
export const passApi = {
  // POST /api/pass (server/src/routes/pass.js): thank-you email aur event pass
  send: async (payload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/pass`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      });
      const data = res.ok ? await res.json() : {};
      return { emailSent: Boolean(data.emailSent) };
    } catch {
      return { emailSent: false };
    }
  },
};