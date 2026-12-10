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
  // Backend target: POST /api/contact
  submit: (payload) =>
    simulateNetwork({ ok: true, ticketId: `TKT-${Math.floor(1000 + Math.random() * 9000)}`, ...payload }),
};
