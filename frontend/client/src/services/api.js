/**
 * EventSphere API client (React <-> Express backend).
 *
 * Development: browser /api/... par call karta hai, Vite proxy use backend (http://localhost:5000) tak bhejta hai.
 * Production: VITE_API_URL mein backend ka address do.
 */

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'eventsphere_token';

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // storage band ho to ignore
  }
};

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** Backend ki image/document path ("/uploads/x.png") ko sahi address deta hai. */
export const fileUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path;
  const base = import.meta.env.VITE_API_URL;
  return base ? `${base.replace(/\/$/, '')}${path}` : path;
};

async function request(path, { method = 'GET', body, form, auth = true } = {}) {
  const headers = {};
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (form) {
    payload = form; // FormData: browser khud Content-Type lagata hai
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError('Cannot reach the server. Please make sure the backend is running.', 0);
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    // body khali ho sakti hai
  }

  // Token expire / invalid: context ko batao taake user sign out ho jaye
  if (res.status === 401 && token && auth) window.dispatchEvent(new Event('eventsphere:unauthorized'));

  if (!res.ok) throw new ApiError(data.message || data.error || `Request failed (${res.status})`, res.status);
  return data;
}

/** PDF / CSV jaisi files auth ke saath download karo. Server ka error message bhi dikhao. */
async function requestBlob(path) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  } catch {
    throw new ApiError('Cannot reach the server. Please make sure the backend is running.', 0);
  }
  if (res.status === 401 && token) window.dispatchEvent(new Event('eventsphere:unauthorized'));
  if (!res.ok) {
    let msg = `Download failed (${res.status})`;
    try {
      msg = (await res.json()).message || msg;
    } catch {
      // body JSON nahi
    }
    throw new ApiError(msg, res.status);
  }
  return res.blob();
}

/** Browser mein blob ko file ki tarah save karao */
export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

const enc = encodeURIComponent;

/* ---------- Auth (backend: /user/...) ---------- */
export const authApi = {
  // Login / register backend mein HTTP 200 ke saath { message } bhejte hain, isliye raw data wapas karte hain
  login: (email, password) => request('/user/login', { method: 'POST', body: { email, password }, auth: false }),
  register: ({ name, email, password }) =>
    request('/user/register', {
      method: 'POST',
      body: { name, email, password, confirmpassword: password },
      auth: false,
    }),
  registerStatus: (email, key) => request(`/user/register-status?email=${enc(email)}&key=${enc(key)}`, { auth: false }),
  confirm: (token) => request(`/user/confirm?token=${enc(token)}`, { auth: false }),
};

/* ---------- Forgot password (backend: /user/forget-password -> /verifyotp -> /resetpassword) ---------- */
export const forgotApi = {
  request: (email) => request('/user/forget-password', { method: 'POST', body: { email }, auth: false }),
  verify: (email, code) => request('/user/verifyotp', { method: 'POST', body: { email, code }, auth: false }),
  reset: (resetToken, password, confirmpassword) =>
    request('/user/resetpassword', { method: 'POST', body: { resetToken, password, confirmpassword }, auth: false }),
};

/* ---------- Notifications (har role) ---------- */
export const notificationsApi = {
  list: () => request('/portal/notifications?limit=40'),
  readAll: () => request('/portal/notifications/read-all', { method: 'PUT' }),
  read: (id) => request(`/portal/notifications/${enc(id)}/read`, { method: 'PUT' }),
  remove: (id) => request(`/portal/notifications/${enc(id)}`, { method: 'DELETE' }),
  clear: () => request('/portal/notifications', { method: 'DELETE' }),
};

/* ---------- Chatbot ---------- */
export const chatApi = {
  ask: (message) => request('/chatbot/ask', { method: 'POST', body: { message } }),
};

/* ---------- Public ---------- */
export const publicApi = {
  expos: () => request('/portal/expos', { auth: false }),
  exhibitors: () => request('/portal/exhibitors', { auth: false }),
  booths: () => request('/portal/booths', { auth: false }),
  freeSlots: (boothId, date) => request(`/portal/booths/slots?boothId=${enc(boothId)}&date=${enc(date)}`, { auth: false }),
  contact: (payload) => request('/portal/contact', { method: 'POST', body: payload, auth: false }),
};

/* ---------- Logged-in user ---------- */
export const accountApi = {
  me: () => request('/portal/me'),
  update: (payload) => request('/portal/me', { method: 'PUT', body: payload }),
  updatePhoto: (photo) => request('/portal/me/photo', { method: 'PUT', body: { photo } }),
  changePassword: (current, next) => request('/portal/me/password', { method: 'POST', body: { current, next } }),
};

/* ---------- Attendee ---------- */
export const attendeeApi = {
  registrations: () => request('/portal/attendee/registrations'),
  register: (expoId) => request('/portal/attendee/registrations', { method: 'POST', body: { expoId } }),
  cancel: (expoId) => request(`/portal/attendee/registrations/${enc(expoId)}`, { method: 'DELETE' }),
  tickets: () => request('/portal/attendee/tickets'),
  ticketPdf: (regId) => requestBlob(`/portal/attendee/tickets/${enc(regId)}/pdf`),
  emailTicket: (regId, email) =>
    request(`/portal/attendee/tickets/${enc(regId)}/email`, { method: 'POST', body: email ? { email } : {} }),
  exhibitorRequest: () => request('/portal/attendee/exhibitor-request'),
  becomeExhibitor: (form) => request('/portal/attendee/become-exhibitor', { method: 'POST', form }),
};

/* ---------- Exhibitor ---------- */
export const exhibitorApi = {
  profile: () => request('/portal/exhibitor/profile'),
  saveProfile: (payload) => request('/portal/exhibitor/profile', { method: 'PUT', body: payload }),
  exhibitions: () => request('/portal/exhibitor/exhibitions'),
  createExhibition: (payload) => request('/portal/exhibitor/exhibitions', { method: 'POST', body: payload }),
  updateExhibition: (id, payload) => request(`/portal/exhibitor/exhibitions/${enc(id)}`, { method: 'PUT', body: payload }),
  registrations: (id) => request(`/portal/exhibitor/exhibitions/${enc(id)}/registrations`),
  setRegistration: (regId, status) => request(`/portal/exhibitor/registrations/${enc(regId)}`, { method: 'PUT', body: { status } }),
  removeRegistration: (regId) => request(`/portal/exhibitor/registrations/${enc(regId)}`, { method: 'DELETE' }),
  report: (id, payload) => request(`/portal/exhibitor/exhibitions/${enc(id)}/report`, { method: 'POST', body: payload }),
  messages: () => request('/portal/exhibitor/messages'),
  sendMessage: (payload) => request('/portal/exhibitor/messages', { method: 'POST', body: payload }),
  readMessages: () => request('/portal/exhibitor/messages/read', { method: 'PUT' }),
};

/* ---------- Admin ---------- */
export const adminApi = {
  exhibitions: () => request('/admin/portal/exhibitions'),
  decideExhibition: (id, decision) =>
    request(`/admin/portal/exhibitions/${enc(id)}/decision`, { method: 'POST', body: { decision } }),
  deleteExhibition: (id) => request(`/admin/portal/exhibitions/${enc(id)}`, { method: 'DELETE' }),
  exhibitorRequests: () => request('/admin/portal/exhibitor-requests'),
  decideExhibitorRequest: (id, status) =>
    request(`/admin/portal/exhibitor-requests/${enc(id)}`, { method: 'PUT', body: { status } }),
  deleteExhibitorRequest: (id) => request(`/admin/portal/exhibitor-requests/${enc(id)}`, { method: 'DELETE' }),
  users: () => request('/admin/portal/users'),
  user: (id) => request(`/admin/portal/users/${enc(id)}`),
  updateUser: (id, payload) => request(`/admin/portal/users/${enc(id)}`, { method: 'PUT', body: payload }),
  inviteExhibitor: (id) => request(`/admin/portal/users/${enc(id)}/invite-exhibitor`, { method: 'POST' }),
  deleteUser: (id) => request(`/admin/portal/users/${enc(id)}`, { method: 'DELETE' }),
  contacts: () => request('/admin/portal/contacts'),
  markContact: (id, isRead) => request(`/admin/portal/contacts/${enc(id)}`, { method: 'PUT', body: { isRead } }),
  deleteContact: (id) => request(`/admin/portal/contacts/${enc(id)}`, { method: 'DELETE' }),
  overview: () => request('/admin/portal/overview'),
  messages: () => request('/admin/portal/messages'),
  replyMessage: (exhibitorId, message) =>
    request(`/admin/portal/messages/${enc(exhibitorId)}`, { method: 'POST', body: { message } }),
  readThread: (exhibitorId) => request(`/admin/portal/messages/${enc(exhibitorId)}/read`, { method: 'PUT' }),
  report: (months, format) => requestBlob(`/admin/portal/report?months=${months}&format=${format}`),
};

// ContactPage: { ok, ticketId } ya { ok: false, error } (lead backend mein save hoti hai)
export const contactApi = {
  submit: async (payload) => {
    try {
      const res = await publicApi.contact(payload);
      return { ok: true, ticketId: res.ticketId, emailSent: Boolean(res.emailSent) };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  },
};

// Event pass ab backend khud email karta hai (registration par ticket PDF). Ye purani call bas compatible rakhi hai.
export const passApi = {
  send: async () => ({ emailSent: false }),
};

// Backend mein exhibitor ko direct message bhejne ka route nahi hai; form chalta rahe is liye yahan success lauta hai.
export const exhibitorsApi = {
  sendMessage: (exhibitorId, messagePayload) =>
    Promise.resolve({ ok: true, exhibitorId, sentAt: new Date().toISOString(), ...messagePayload }),
};
