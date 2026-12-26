import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_SESSIONS, INITIAL_SUPPORT_TICKETS } from '../data/mockData';
import { MAX_SEATS, MIN_EXHIBITION_SEATS } from '../config/seats';
import { TIME_SLOTS } from '../config/exhibitions';
import { LIMITS, clean, countWords, validateEmail, validateName, validateNewPassword, validatePhone, validateText } from '../utils/validation';
import {
  accountApi,
  adminApi,
  attendeeApi,
  authApi,
  exhibitorApi,
  getToken,
  notificationsApi,
  publicApi,
  saveBlob,
  setToken,
} from '../services/api';

/**
 * EventSphere app state, ab Express + MongoDB backend se (services/api.js).
 *
 * UI components pehle jaise hi `useAppState()` se kaam karte hain. Bas jo functions pehle foran
 * jawab dete the (registerForExpo, submitExhibition, reviewApplication ...) wo ab backend ko call karte hain,
 * is liye `await` karna padta hai.
 *
 * Sirf ye cheezein abhi bhi local/demo hain jin ka backend route nahi hai:
 * sessions (schedule), support tickets, neighbour-exhibitor chat, bookmarks.
 */

const AUTH_STORAGE_KEY = 'eventsphere_auth_user';
const BOOKMARKS_STORAGE_KEY = 'eventsphere_bookmarks';
const EXPO_BOOKMARKS_KEY = 'eventsphere_expo_bookmarks';

const BLANK_EXHIBITOR_PROFILE = {
  companyName: '',
  tagline: '',
  category: '',
  website: '',
  country: '',
  city: '',
  description: '',
  logoInitials: '',
  assignedBoothId: null,
  documents: [],
};

// Neighbour exhibitors ke saath chat abhi demo hai (organizer wali chat asli hai)
const NEIGHBOUR_MESSAGES = [
  {
    id: 'msg-2',
    channel: 'Neighbor: Aurelia MedSystems (A4)',
    sender: 'Dr. Clara Rossi',
    text: 'Looking forward to coordinating our shared aisle demo hours during Day 1.',
    time: 'Yesterday',
    fromMe: false,
  },
];

const norm = (email) => String(email || '').trim().toLowerCase();

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage error ignore
  }
}

const timeAgo = (iso) => {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  return d === 1 ? 'Yesterday' : `${d} days ago`;
};

const fail = (e, fallback = 'Something went wrong. Please try again.') => ({ ok: false, error: e?.message || fallback });

const sessionUser = (u) => ({ id: String(u.id), name: u.name, email: u.email, role: u.role, phone: u.phone || '', photo: u.photo || '' });

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [user, setUser] = useState(() => (getToken() ? readJson(AUTH_STORAGE_KEY, null) : null));

  // ---- Public data ----
  const [expos, setExpos] = useState([]);
  const [exhibitors, setExhibitors] = useState([]);
  const [booths, setBooths] = useState([]);
  const [publicLoaded, setPublicLoaded] = useState(false);

  // ---- Attendee ----
  const [registrations, setRegistrations] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [walletCurrency, setWalletCurrency] = useState('');
  const [myTickets, setMyTickets] = useState([]);
  const [myExhibitorRequest, setMyExhibitorRequest] = useState(null);

  // ---- Exhibitor ----
  const [exhibitorProfile, setExhibitorProfileState] = useState(BLANK_EXHIBITOR_PROFILE);
  const [myMessages, setMyMessages] = useState([]); // organizer ke saath (backend)

  // ---- Exhibitor (apni) + Admin (sab) ----
  const [exhibitionRequests, setExhibitionRequests] = useState([]);

  // ---- Admin ----
  const [users, setUsers] = useState([]);
  const [exhibitorRequests, setExhibitorRequests] = useState([]);
  const [contactLeads, setContactLeads] = useState([]);
  const [adminThreads, setAdminThreads] = useState([]);
  const [overview, setOverview] = useState(null);

  // ---- Local / demo ----
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [tickets, setSupportTickets] = useState(INITIAL_SUPPORT_TICKETS);
  const [messages, setMessages] = useState(NEIGHBOUR_MESSAGES);
  const [localNotifications, setLocalNotifications] = useState([]);
  const [serverNotifications, setServerNotifications] = useState([]);
  const [bookmarkedExpoIds, setBookmarkedExpoIds] = useState(() => readJson(EXPO_BOOKMARKS_KEY, []));
  const [registeredSessionIds, setRegisteredSessionIds] = useState([]);
  const [bookmarkedSessionIds, setBookmarkedSessionIds] = useState(() => readJson(BOOKMARKS_STORAGE_KEY, []));

  useEffect(() => writeJson(EXPO_BOOKMARKS_KEY, bookmarkedExpoIds), [bookmarkedExpoIds]);
  useEffect(() => writeJson(BOOKMARKS_STORAGE_KEY, bookmarkedSessionIds), [bookmarkedSessionIds]);
  useEffect(() => {
    try {
      if (user) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      else localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [user]);

  /* ------------------------------------------------------------------ */
  /* Notifications                                                       */
  /* ------------------------------------------------------------------ */

  const addNotification = (title, detail, role = 'all') => {
    setLocalNotifications((prev) =>
      [{ id: `local-${Date.now()}-${Math.random()}`, title, detail, ts: Date.now(), unread: true, role }, ...prev].slice(0, 20)
    );
  };

  const notifications = useMemo(
    () =>
      [
        ...localNotifications.map((n) => ({ ...n, time: timeAgo(n.ts) })),
        ...serverNotifications.map((n) => ({ ...n, role: user?.role || 'all', ts: new Date(n.createdAt).getTime(), time: timeAgo(n.createdAt) })),
      ].sort((a, b) => b.ts - a.ts),
    [localNotifications, serverNotifications, user?.role]
  );

  const markAllNotificationsRead = () => {
    setLocalNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    setServerNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    if (getToken()) notificationsApi.readAll().catch(() => {});
  };

  const refreshNotifications = useCallback(async () => {
    if (!getToken()) return;
    try {
      setServerNotifications((await notificationsApi.list()).data);
    } catch {
      // bell purani list rakhe
    }
  }, []);

  /* ------------------------------------------------------------------ */
  /* Data loading                                                        */
  /* ------------------------------------------------------------------ */

  const refreshPublic = useCallback(async () => {
    try {
      const [e, x, b] = await Promise.all([publicApi.expos(), publicApi.exhibitors(), publicApi.booths()]);
      setExpos(e.data);
      setExhibitors(x.data);
      setBooths(b.data);
    } catch (err) {
      console.warn('Could not load public data:', err.message);
    } finally {
      setPublicLoaded(true);
    }
  }, []);

  const loadPrivate = useCallback(async (role) => {
    try {
      if (role === 'attendee') {
        const [r, er, tk] = await Promise.all([attendeeApi.registrations(), attendeeApi.exhibitorRequest(), attendeeApi.tickets()]);
        setMyTickets(tk.data);
        setRegistrations(r.registrations);
        setWalletBalance(r.wallet);
        setWalletCurrency(r.currency);
        setMyExhibitorRequest(er.request);
      } else if (role === 'exhibitor') {
        const [p, ex, ms] = await Promise.all([exhibitorApi.profile(), exhibitorApi.exhibitions(), exhibitorApi.messages()]);
        setExhibitorProfileState(p.profile || BLANK_EXHIBITOR_PROFILE);
        setExhibitionRequests(ex.data);
        setMyMessages(ms.data);
      } else if (role === 'admin') {
        const [ap, us, er, ct, th, ov] = await Promise.all([
          adminApi.exhibitions(),
          adminApi.users(),
          adminApi.exhibitorRequests(),
          adminApi.contacts(),
          adminApi.messages(),
          adminApi.overview(),
        ]);
        setExhibitionRequests(ap.data);
        setUsers(us.data);
        setExhibitorRequests(er.data);
        setContactLeads(ct.data);
        setAdminThreads(th.data);
        setOverview(ov);
      }
    } catch (err) {
      console.warn('Could not load account data:', err.message);
    }
  }, []);

  const clearPrivate = () => {
    setRegistrations([]);
    setWalletBalance(0);
    setWalletCurrency('');
    setMyTickets([]);
    setMyExhibitorRequest(null);
    setExhibitorProfileState(BLANK_EXHIBITOR_PROFILE);
    setMyMessages([]);
    setExhibitionRequests([]);
    setUsers([]);
    setExhibitorRequests([]);
    setContactLeads([]);
    setAdminThreads([]);
    setOverview(null);
    setServerNotifications([]);
  };

  const signOut = useCallback(() => {
    setToken(null);
    setUser(null);
    clearPrivate();
  }, []);

  useEffect(() => {
    refreshPublic();
  }, [refreshPublic]);

  useEffect(() => {
    if (user?.role) loadPrivate(user.role);
  }, [user?.id, user?.role, loadPrivate]);

  // Page reload par token check + role / photo refresh
  useEffect(() => {
    if (!getToken()) return;
    accountApi
      .me()
      .then(({ user: u }) => setUser(sessionUser(u)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onUnauthorized = () => signOut();
    window.addEventListener('eventsphere:unauthorized', onUnauthorized);
    return () => window.removeEventListener('eventsphere:unauthorized', onUnauthorized);
  }, [signOut]);

  // Notifications, chat aur leads har 20 second mein khud refresh
  useEffect(() => {
    if (!user) return undefined;
    refreshNotifications();
    const id = setInterval(() => {
      refreshNotifications();
      if (user.role === 'exhibitor') exhibitorApi.messages().then((ms) => setMyMessages(ms.data)).catch(() => {});
      if (user.role === 'admin') {
        adminApi.messages().then((th) => setAdminThreads(th.data)).catch(() => {});
        adminApi.contacts().then((ct) => setContactLeads(ct.data)).catch(() => {});
      }
    }, 20000);
    return () => clearInterval(id);
  }, [user?.id, user?.role, refreshNotifications]);

  const refreshAll = async () => {
    await Promise.all([refreshPublic(), user?.role ? loadPrivate(user.role) : null]);
  };

  /* ------------------------------------------------------------------ */
  /* Auth + profile                                                      */
  /* ------------------------------------------------------------------ */

  const startSession = (token, u) => {
    const profile = sessionUser(u);
    setToken(token);
    setUser(profile);
    return profile;
  };

  const login = async ({ email, password }) => {
    try {
      const res = await authApi.login(email.trim(), password);
      if (!res.token) return { ok: false, error: res.message || 'Sign in failed.' };
      const profile = startSession(res.token, res.user);
      addNotification('Signed In', `Welcome back, ${profile.name} (${profile.role.toUpperCase()}).`);
      return { ok: true, profile };
    } catch (e) {
      return fail(e);
    }
  };

  /** Naya account (hamesha attendee; exhibitor "Become an exhibitor" request ke baad admin approve karta hai). */
  const register = async ({ name, email, password }) => {
    try {
      const res = await authApi.register({ name: clean(name), email: clean(email), password });
      if (!res.success) return { ok: false, error: res.message || 'Could not create the account.' };
      return { ok: true, pollKey: res.pollKey, email: clean(email).toLowerCase(), message: res.message };
    } catch (e) {
      return fail(e);
    }
  };

  /** Register ke baad ek baar poochta hai ke email confirm hui; hote hi login ho jata hai. */
  const waitForConfirmation = async (email, pollKey) => {
    try {
      const res = await authApi.registerStatus(email, pollKey);
      if (res.status === 'pending') return { ok: true, pending: true };
      if (res.status === 'confirmed' && res.token) {
        const profile = startSession(res.token, res.user);
        addNotification('Account created', `Welcome to EventSphere, ${profile.name}.`);
        return { ok: true, pending: false, profile };
      }
      return { ok: false, error: res.message || 'This registration can not be completed.' };
    } catch (e) {
      return fail(e);
    }
  };

  const confirmEmail = async (token) => {
    try {
      const res = await authApi.confirm(token);
      return { ok: !!res.success, message: res.message };
    } catch (e) {
      return fail(e);
    }
  };

  const updateProfile = async ({ name, email, phone }) => {
    if (!user) return { ok: false, error: 'You are not signed in.' };
    const invalid = validateName(name) || validateEmail(email) || validatePhone(phone);
    if (invalid) return { ok: false, error: invalid };
    try {
      const res = await accountApi.update({ name: clean(name), email: clean(email), phone: phone === undefined ? undefined : clean(phone) });
      const profile = sessionUser({ ...user, ...res.user });
      setUser(profile);
      if (user.role === 'admin') adminApi.users().then((us) => setUsers(us.data)).catch(() => {});
      addNotification('Profile updated', 'Your account details were saved.');
      return { ok: true, profile };
    } catch (e) {
      return fail(e);
    }
  };

  const updatePhoto = async (photo) => {
    if (!user) return { ok: false, error: 'You are not signed in.' };
    try {
      await accountApi.updatePhoto(photo);
      setUser((prev) => ({ ...prev, photo }));
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  };

  /** Kisi bhi user ki profile photo (jahan wo dikhaya jata hai wahan se dhoondh leta hai). */
  const getPhoto = (email) => {
    const key = norm(email);
    if (!key) return '';
    if (user && norm(user.email) === key) return user.photo || '';
    return (
      users.find((u) => norm(u.email) === key)?.photo ||
      exhibitionRequests.find((a) => norm(a.email) === key && a.photo)?.photo ||
      exhibitors.find((x) => norm(x.email) === key)?.photo ||
      expos.find((x) => norm(x.exhibitorEmail) === key && x.exhibitorPhoto)?.exhibitorPhoto ||
      ''
    );
  };

  const changePassword = async ({ current, next }) => {
    if (!user) return { ok: false, error: 'You are not signed in.' };
    const weak = validateNewPassword(next);
    if (weak) return { ok: false, error: weak };
    try {
      await accountApi.changePassword(current, next);
      addNotification('Password changed', 'Your password was updated.');
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  };

  /* ------------------------------------------------------------------ */
  /* Attendee                                                            */
  /* ------------------------------------------------------------------ */

  const registeredExpoIds = registrations.filter((r) => ['approved', 'pending'].includes(r.status)).map((r) => r.expoId);
  const getSeatsLeft = (expo) => Math.max(0, (expo?.seatsTotal || 0) - (expo?.seatsBooked || 0));

  const registerForExpo = async (expoId) => {
    if (!user) return { ok: false, error: 'Please sign in to register.' };
    try {
      const res = await attendeeApi.register(expoId);
      addNotification('Expo Registration Confirmed', res.paid > 0 ? `${res.paid} paid. Ticket ${res.ticketNo} issued.` : `Free ticket ${res.ticketNo} issued.`);
      await Promise.all([loadPrivate('attendee'), refreshPublic()]);
      return { ok: true, ticketNo: res.ticketNo };
    } catch (e) {
      return fail(e);
    }
  };

  const cancelRegistration = async (expoId) => {
    try {
      const res = await attendeeApi.cancel(expoId);
      addNotification('Registration Cancelled', res.refund > 0 ? `${res.refund} refunded to your wallet.` : 'Your ticket was cancelled.');
      await Promise.all([loadPrivate('attendee'), refreshPublic()]);
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  };

  const downloadTicket = async (registrationId, ticketNo) => {
    try {
      saveBlob(await attendeeApi.ticketPdf(registrationId), `ticket-${ticketNo}.pdf`);
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  };

  const emailTicket = async (registrationId, email) => {
    try {
      const res = await attendeeApi.emailTicket(registrationId, email);
      addNotification('Ticket emailed', `Sent to ${res.sentTo}.`);
      return { ok: true, sentTo: res.sentTo };
    } catch (e) {
      return fail(e);
    }
  };

  /** "Become an exhibitor": company details + registration document (FormData). */
  const submitExhibitorRequest = async (formData) => {
    try {
      const sent = await attendeeApi.becomeExhibitor(formData);
      if (sent.approved) return { ok: true, approved: true };
      await loadPrivate('attendee');
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  };

  const toggleBookmarkExpo = (expoId) =>
    setBookmarkedExpoIds((prev) => (prev.includes(expoId) ? prev.filter((id) => id !== expoId) : [...prev, expoId]));

  const toggleSessionRegistration = (sessionId) => {
    setRegisteredSessionIds((prev) => {
      const exists = prev.includes(sessionId);
      if (!exists) {
        const ses = sessions.find((s) => s.id === sessionId);
        addNotification('Session Reserved', `Seat confirmed for "${ses?.title}".`);
      }
      return exists ? prev.filter((id) => id !== sessionId) : [...prev, sessionId];
    });
  };

  const toggleBookmarkSession = (sessionId) =>
    setBookmarkedSessionIds((prev) => (prev.includes(sessionId) ? prev.filter((id) => id !== sessionId) : [...prev, sessionId]));

  /* ------------------------------------------------------------------ */
  /* Exhibitor                                                           */
  /* ------------------------------------------------------------------ */

  // Company record read-only hai (profile page par); ye sirf purane callers ke liye hai
  const setExhibitorProfile = (updater) => {
    setExhibitorProfileState((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  };
  const createExhibitorProfile = () => {};

  // Admin ke Messages page ko email se profile chahiye
  const exhibitorProfiles = useMemo(() => {
    const map = {};
    exhibitors.forEach((x) => {
      if (x.email) map[norm(x.email)] = { companyName: x.name, category: x.category, assignedBoothId: x.boothId === 'TBA' ? null : x.boothId };
    });
    if (user?.role === 'exhibitor') map[norm(user.email)] = exhibitorProfile;
    return map;
  }, [exhibitors, exhibitorProfile, user]);

  /** Booth + date par kaun se slots free hain (backend se). */
  const getFreeSlots = async (boothId, date) => {
    try {
      return (await publicApi.freeSlots(boothId, date)).free;
    } catch {
      return TIME_SLOTS;
    }
  };

  /** Purani sync API: ab sirf apni loaded list se ghalat-slot ka andaza lagata hai (asli check backend mein hota hai). */
  const getTakenSlots = (boothId, date) =>
    exhibitionRequests
      .filter((a) => a.boothId === boothId && a.date === date && ['Pending', 'Approved'].includes(a.status))
      .map((a) => a.timeSlot);

  /** "Register Exhibitions" modal submit. Admin approve karega to Events par publish hoga. */
  const submitExhibition = async (payload) => {
    const topic = clean(payload.topic);
    const description = clean(payload.description);
    const invalid =
      validateText(topic, { label: 'Topic', min: 3 }) || validateText(description, { label: 'Description', max: LIMITS.description });
    if (invalid) return { ok: false, error: invalid };
    if (countWords(description) < 10) return { ok: false, error: 'Description needs at least 10 words.' };
    if (!String(payload.poster || '').startsWith('data:image/jpeg;base64,')) return { ok: false, error: 'Please upload the official poster.' };
    if (payload.fee === 'Paid' && !(Number(payload.feeAmount) > 0)) return { ok: false, error: 'Enter the fee amount for a paid exhibition.' };
    if (payload.fee === 'Paid' && Number(payload.feeAmount) > 10000) return { ok: false, error: 'Fee cannot be more than $10,000.' };
    const seats = Number(payload.seats);
    if (!Number.isInteger(seats) || seats < MIN_EXHIBITION_SEATS || seats > MAX_SEATS) {
      return { ok: false, error: `Seats must be a whole number between ${MIN_EXHIBITION_SEATS} and ${MAX_SEATS}.` };
    }
    try {
      await exhibitorApi.createExhibition({ ...payload, topic, description, seats });
      addNotification('Exhibition Submitted', `"${topic}" was sent for approval.`, 'exhibitor');
      await Promise.all([loadPrivate('exhibitor'), refreshPublic()]);
      return { ok: true };
    } catch (e) {
      await refreshPublic(); // booth list taza karo (shayad kisi aur ne le liya)
      return fail(e);
    }
  };

  const updateExhibition = async (id, payload) => {
    try {
      await exhibitorApi.updateExhibition(id, payload);
      await Promise.all([loadPrivate('exhibitor'), refreshPublic()]);
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  };

  const fetchRegistrations = async (exhibitionId) => {
    try {
      return { ok: true, data: (await exhibitorApi.registrations(exhibitionId)).data };
    } catch (e) {
      return fail(e);
    }
  };

  const setRegistrationStatus = async (regId, status) => {
    try {
      await exhibitorApi.setRegistration(regId, status);
      await refreshPublic();
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  };

  const removeRegistration = async (regId) => {
    try {
      await exhibitorApi.removeRegistration(regId);
      await refreshPublic();
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  };

  const reportAttendees = async (exhibitionId, complaint, emails) => {
    try {
      await exhibitorApi.report(exhibitionId, { complaint, emails });
      addNotification('Report sent', 'The organizer has been notified.');
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  };

  // Neighbour channels ke liye purani local API (organizer chat sendChat se jati hai)
  const sendExhibitorMessage = (channel, text) => {
    setMessages((prev) => [
      ...prev,
      { id: `msg-${Date.now()}`, channel, sender: exhibitorProfile.companyName || user?.name || 'Exhibitor', text, time: 'Just now', fromMe: true },
    ]);
  };

  /* ------------------------------------------------------------------ */
  /* Organizer <-> exhibitor chat (backend: Messages)                    */
  /* ------------------------------------------------------------------ */

  // conversations[exhibitorEmail] = [{ id, from: 'admin' | 'exhibitor', sender, text, at, readAt }]
  const conversations = useMemo(() => {
    const fromBackend = (m, fromAdmin) => ({
      id: m.id,
      from: fromAdmin ? 'admin' : 'exhibitor',
      sender: m.sender,
      text: m.text,
      subject: m.subject,
      topic: m.topic,
      at: m.createdAt,
      readAt: m.isRead ? m.createdAt : null,
    });
    const map = {};
    if (user?.role === 'admin') {
      adminThreads.forEach((t) => {
        map[norm(t.email)] = t.messages.map((m) => fromBackend(m, m.fromMe));
      });
    } else if (user?.role === 'exhibitor') {
      map[norm(user.email)] = myMessages.map((m) => fromBackend(m, !m.fromMe));
    }
    return map;
  }, [adminThreads, myMessages, user]);

  const adminUnreadByKey = {};
  Object.entries(conversations).forEach(([k, list]) => {
    const n = list.filter((m) => m.from === 'exhibitor' && !m.readAt).length;
    if (n) adminUnreadByKey[k] = n;
  });
  const adminUnreadChats = Object.values(adminUnreadByKey).reduce((a, b) => a + b, 0);
  const myUnreadChats = user?.role === 'exhibitor' ? myMessages.filter((m) => !m.fromMe && !m.isRead).length : 0;

  const userIdByEmail = useRef({});
  userIdByEmail.current = {};
  users.forEach((u) => {
    userIdByEmail.current[norm(u.email)] = u.id;
  });
  exhibitors.forEach((x) => {
    if (x.email && x.userId) userIdByEmail.current[norm(x.email)] = x.userId;
  });
  adminThreads.forEach((t) => {
    userIdByEmail.current[norm(t.email)] = t.exhibitorId;
  });

  /** Message bhejo. Admin: kisi bhi exhibitor ko. Exhibitor: organizer ko. Result { ok, error } wapas deta hai. */
  const sendChat = async ({ exhibitorKey, from, text }) => {
    const key = norm(exhibitorKey);
    if (!key || !text) return { ok: false, error: 'Nothing to send.' };
    try {
      if (from === 'admin') {
        const id = userIdByEmail.current[key];
        if (!id) return { ok: false, error: 'This exhibitor does not have an account yet.' };
        await adminApi.replyMessage(id, text);
        setAdminThreads((await adminApi.messages()).data);
      } else {
        await exhibitorApi.sendMessage({ message: text });
        setMyMessages((await exhibitorApi.messages()).data);
      }
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  };

  /** Thread khulne par doosri taraf ke messages "seen" ho jate hain. */
  const markChatRead = (exhibitorKey, reader) => {
    const key = norm(exhibitorKey);
    if (reader === 'admin') {
      const id = userIdByEmail.current[key];
      setAdminThreads((prev) =>
        prev.map((t) => (norm(t.email) === key ? { ...t, unread: 0, messages: t.messages.map((m) => (m.fromMe ? m : { ...m, isRead: true })) } : t))
      );
      if (id) adminApi.readThread(id).catch(() => {});
    } else {
      setMyMessages((prev) => prev.map((m) => (m.fromMe ? m : { ...m, isRead: true })));
      exhibitorApi.readMessages().catch(() => {});
    }
  };

  /* ------------------------------------------------------------------ */
  /* Admin                                                               */
  /* ------------------------------------------------------------------ */

  // `applications`: admin ko exhibition requests + "become an exhibitor" requests, exhibitor ko apni exhibitions
  const applications = useMemo(() => {
    const requests = exhibitorRequests.map((r) => ({
      id: r.id,
      userId: r.userId,
      status: r.status,
      companyName: r.companyName,
      contactName: r.contactName,
      email: r.email,
      category: r.category,
      country: r.country,
      city: r.city,
      website: r.website,
      expoName: r.expoName,
      notes: r.description,
      submittedAt: r.submittedAt,
      documents: r.documentName ? [r.documentName] : [],
      documentUrl: r.documentUrl,
      files: r.files || [],
      logoUrl: r.logoUrl,
    }));
    return [...exhibitionRequests, ...requests];
  }, [exhibitionRequests, exhibitorRequests]);

  const adminRun = async (fn, notice) => {
    try {
      await fn();
      if (notice) addNotification(notice[0], notice[1], 'admin');
      await refreshAll();
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  };

  /** Exhibition request: decision = 'Approved' | 'Rejected' */
  const reviewApplication = (appId, decision) =>
    adminRun(() => adminApi.decideExhibition(appId, String(decision).toLowerCase()), [
      `Application ${decision}`,
      decision === 'Approved' ? 'The exhibition is now live on the Events page.' : 'The booth was released.',
    ]);

  const deleteApplication = (appId) => adminRun(() => adminApi.deleteExhibition(appId));

  /** "Become an exhibitor" request: 'Approved' | 'Rejected' | 'Pending' */
  const setRequestStatus = (appId, status) =>
    adminRun(() => adminApi.decideExhibitorRequest(appId, String(status).toLowerCase()), [
      `Exhibitor request ${String(status).toLowerCase()}`,
      'The user role was updated.',
    ]);

  const deleteExhibitorRequest = (id) => adminRun(() => adminApi.deleteExhibitorRequest(id));

  // Khatam hui exhibitions backend khud hatata hai (har minute), isliye ye sirf list refresh karta hai
  const completeExhibition = () => refreshAll();

  const addContactLead = () => null; // lead /portal/contact par backend mein pehle hi save ho chuki hoti hai
  const setContactLeadRead = (leadId, read = true) => adminRun(() => adminApi.markContact(leadId, read));
  const deleteContactLead = (leadId) => adminRun(() => adminApi.deleteContact(leadId));

  const updateUserStatus = (userId, status) => adminRun(() => adminApi.updateUser(userId, { status: String(status).toLowerCase() }));
  const updateUserRole = (userId, role) => adminRun(() => adminApi.updateUser(userId, { role }));
  const inviteExhibitor = (userId) => adminRun(() => adminApi.inviteExhibitor(userId));
  const deleteUser = (userId) => adminRun(() => adminApi.deleteUser(userId));

  const getUserDetails = async (id) => {
    try {
      return { ok: true, data: (await adminApi.user(id)).data };
    } catch (e) {
      return fail(e);
    }
  };

  const downloadReport = async (months, format) => {
    try {
      saveBlob(await adminApi.report(months, format), `eventsphere-report-${months}m.${format}`);
      addNotification('Report downloaded', `Last ${months} month${months > 1 ? 's' : ''} (${format.toUpperCase()}).`, 'admin');
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  };

  const resolveTicket = (ticketId) => setSupportTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status: 'Resolved' } : t)));

  const createSession = (sessionData) => {
    const created = { id: `ses-${Date.now()}`, registeredCount: 0, capacity: Number(sessionData.capacity) || 150, ...sessionData };
    setSessions((prev) => [created, ...prev]);
  };
  const updateSession = (id, updates) => setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));

  // Ye purane (mock-time) functions ab backend ke bina kuch nahi karte: booth/event ab exhibitor form + admin approval se chalte hain
  const createExpo = () => {};
  const updateExpo = () => {};
  const deleteExpo = () => {};
  const reserveBooth = () => {};
  const updateBoothStatus = () => {};
  const submitExpoApplication = () => ({ ok: true });
  const signIn = () => null;

  return (
    <AppStateContext.Provider
      value={{
        // auth
        user,
        signIn,
        login,
        register,
        waitForConfirmation,
        confirmEmail,
        updateProfile,
        changePassword,
        updatePhoto,
        getPhoto,
        signOut,
        // public data
        expos,
        createExpo,
        updateExpo,
        deleteExpo,
        exhibitors,
        setExhibitors,
        booths,
        reserveBooth,
        updateBoothStatus,
        publicLoaded,
        refreshPublic,
        sessions,
        createSession,
        updateSession,
        // attendee
        registeredExpoIds,
        registerForExpo,
        cancelRegistration,
        getSeatsLeft,
        walletBalance,
        walletCurrency,
        myTickets,
        downloadTicket,
        emailTicket,
        myExhibitorRequest,
        submitExhibitorRequest,
        bookmarkedExpoIds,
        toggleBookmarkExpo,
        registeredSessionIds,
        toggleSessionRegistration,
        bookmarkedSessionIds,
        toggleBookmarkSession,
        // exhibitor
        exhibitorProfile,
        exhibitorProfiles,
        setExhibitorProfile,
        createExhibitorProfile,
        getFreeSlots,
        getTakenSlots,
        submitExhibition,
        submitExpoApplication,
        updateExhibition,
        fetchRegistrations,
        setRegistrationStatus,
        removeRegistration,
        reportAttendees,
        messages,
        sendExhibitorMessage,
        conversations,
        sendChat,
        markChatRead,
        adminUnreadByKey,
        adminUnreadChats,
        myUnreadChats,
        // exhibitions + requests
        applications,
        reviewApplication,
        deleteApplication,
        setRequestStatus,
        deleteExhibitorRequest,
        completeExhibition,
        // admin
        users,
        updateUserRole,
        updateUserStatus,
        inviteExhibitor,
        deleteUser,
        getUserDetails,
        contactLeads,
        addContactLead,
        setContactLeadRead,
        deleteContactLead,
        overview,
        downloadReport,
        tickets,
        resolveTicket,
        // notifications
        notifications,
        addNotification,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
