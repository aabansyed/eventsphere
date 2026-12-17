import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  INITIAL_APPLICATIONS,
  INITIAL_BOOTHS,
  INITIAL_EXHIBITORS,
  INITIAL_EXPOS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SESSIONS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_USERS,
} from '../data/mockData';
import { DEFAULT_SEATS, WALLET_START, MAX_SEATS, MIN_EXHIBITION_SEATS, clampSeats, getPrice } from '../config/seats';
import { TIME_SLOTS, formatDate, getNow, isExhibitionOver } from '../config/exhibitions';
import { INITIAL_CONTACT_LEADS } from '../data/adminSeed';
import { LIMITS, clean, countWords, validateEmail, validateName, validateNewPassword, validatePhone, validateText } from '../utils/validation';

const AUTH_STORAGE_KEY = 'eventsphere_auth_user';
const BOOKMARKS_STORAGE_KEY = 'eventsphere_bookmarks';
const EXPO_BOOKMARKS_KEY = 'eventsphere_expo_bookmarks';
const REGISTRATIONS_KEY = 'eventsphere_registrations'; // { email: { expoId: paidAmount } }
const WALLETS_KEY = 'eventsphere_wallets'; // { email: balance }
const EXHIBITOR_PROFILES_KEY = 'eventsphere_exhibitor_profiles'; // { email: exhibitorProfile }
const CONTACT_LEADS_KEY = 'eventsphere_contact_leads';
const CHATS_KEY = 'eventsphere_chats'; // { [exhibitorEmail]: Message[] } shared by organizer + exhibitor portals

// Users ka status ab teen hi: Approved / Pending / Rejected (purane 'Active' / 'Pending Review' convert ho jate hain)
const normalizeUserStatus = (st) => (st === 'Active' ? 'Approved' : st === 'Pending Review' ? 'Pending' : st || 'Approved');

// Demo exhibitor (Maya Chen) ka profile
const DEFAULT_EXHIBITOR_PROFILE = {
  companyName: 'Vanguard Robotics Corp',
  tagline: 'Autonomous Warehouse & Assembly Cobots',
  category: 'Industrial & Robotics',
  website: 'https://vanguard-robotics.example.com',
  country: 'Germany',
  city: 'Munich',
  description:
    'Engineering precision 6-axis collaborative robots and vision-guided palletizing systems deployed across 400+ manufacturing plants worldwide.',
  logoInitials: 'VR',
  assignedBoothId: 'A1',
  documents: [
    { id: 'doc-1', name: 'Trade_License_2026.pdf', type: 'Company Registration', status: 'Verified' },
  ],
};

// Naye exhibitor ka profile (signup form se bharta hai)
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


// Organizer <-> exhibitor conversations. One thread per exhibitor, keyed by the exhibitor's email.
// Message: { id, from: 'admin' | 'exhibitor', sender, text, at (ISO), readAt (ISO | null) }
function seedChats() {
  const at = new Date();
  at.setHours(10, 20, 0, 0);
  return {
    'expo@vanguard-robotics.example.com': [
      {
        id: 'seed-1',
        from: 'admin',
        sender: 'Marcus Sterling (Organizer)',
        text: 'Your 3-phase 63A floor power drop at Booth A1 is scheduled for Oct 17 morning.',
        at: at.toISOString(),
        readAt: null,
      },
    ],
  };
}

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
    // Ignore storage errors
  }
}


// ---------------------------------------------------------------------------
// Local demo account store (browser only). A real deployment must move this to
// the backend (hashed passwords with bcrypt/argon2, JWT or session cookies).
// ---------------------------------------------------------------------------
const ACCOUNTS_KEY = 'eventsphere_accounts';
const DEMO_PASSWORD = 'eventsphere-demo';
const DEMO_ACCOUNTS = [
  { name: 'Elena Vance', email: 'elena.vance@enterprise.com', role: 'attendee' },
  { name: 'Maya Chen', email: 'expo@vanguard-robotics.example.com', role: 'exhibitor' },
  { name: 'Marcus Sterling', email: 'admin@eventsphere.io', role: 'admin' },
];

const norm = (email) => String(email || '').trim().toLowerCase();

const newSalt = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16))).map((b) => b.toString(16).padStart(2, '0')).join('');

async function hashPassword(salt, password) {
  const data = new TextEncoder().encode(`${salt}::${password}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function readAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeAccounts(list) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
}

async function loadAccounts() {
  const existing = readAccounts();
  if (existing) return existing;
  const seeded = await Promise.all(
    DEMO_ACCOUNTS.map(async (a, i) => {
      const salt = newSalt();
      return { id: `acc-demo-${i + 1}`, ...a, salt, passwordHash: await hashPassword(salt, DEMO_PASSWORD) };
    })
  );
  writeAccounts(seeded);
  return seeded;
}

const publicProfile = (a) => ({ id: a.id, name: a.name, email: a.email, role: a.role, photo: a.photo || '', phone: a.phone || '' });

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [expos, setExpos] = useState(INITIAL_EXPOS);
  const [exhibitors, setExhibitors] = useState(INITIAL_EXHIBITORS);
  const [booths, setBooths] = useState(INITIAL_BOOTHS);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [applications, setApplications] = useState(INITIAL_APPLICATIONS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [users, setUsers] = useState(() => INITIAL_USERS.map((u) => ({ ...u, status: normalizeUserStatus(u.status) })));
  const [tickets, setTickets] = useState(INITIAL_SUPPORT_TICKETS);

  const [registrations, setRegistrations] = useState(() => readJson(REGISTRATIONS_KEY, {}));
  const [wallets, setWallets] = useState(() => readJson(WALLETS_KEY, {}));
  const [contactLeads, setContactLeads] = useState(() => readJson(CONTACT_LEADS_KEY, INITIAL_CONTACT_LEADS));
  const [bookmarkedExpoIds, setBookmarkedExpoIds] = useState(() => readJson(EXPO_BOOKMARKS_KEY, []));
  const [registeredSessionIds, setRegisteredSessionIds] = useState(['ses-1']);
  const [bookmarkedSessionIds, setBookmarkedSessionIds] = useState(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : ['ses-1', 'ses-3'];
    } catch {
      return ['ses-1', 'ses-3'];
    }
  });

  // Exhibitor profiles: har exhibitor ka apna profile, email se save hota hai
  const [exhibitorProfiles, setExhibitorProfiles] = useState(() => readJson(EXHIBITOR_PROFILES_KEY, {}));

  const [messages, setMessages] = useState([
    {
      id: 'msg-1',
      channel: 'Organizer Desk',
      sender: 'Marcus Sterling (Organizer)',
      text: 'Your 3-phase 63A floor power drop at Booth A1 is scheduled for Oct 17 morning.',
      time: '10:20 AM',
      fromMe: false,
    },
    {
      id: 'msg-2',
      channel: 'Neighbor: Aurelia MedSystems (A4)',
      sender: 'Dr. Clara Rossi',
      text: 'Looking forward to coordinating our shared aisle demo hours during Day 1.',
      time: 'Yesterday',
      fromMe: false,
    },
  ]);

  useEffect(() => {
    try {
      if (user) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      else localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarkedSessionIds));
    } catch {
      // Ignore
    }
  }, [bookmarkedSessionIds]);

  useEffect(() => writeJson(REGISTRATIONS_KEY, registrations), [registrations]);
  useEffect(() => writeJson(WALLETS_KEY, wallets), [wallets]);
  useEffect(() => writeJson(CONTACT_LEADS_KEY, contactLeads), [contactLeads]);
  useEffect(() => writeJson(EXHIBITOR_PROFILES_KEY, exhibitorProfiles), [exhibitorProfiles]);
  useEffect(() => writeJson(EXPO_BOOKMARKS_KEY, bookmarkedExpoIds), [bookmarkedExpoIds]);

  // ---- Organizer <-> exhibitor chat (persisted, synced across tabs) ----
  const [conversations, setConversations] = useState(() => {
    const saved = readJson(CHATS_KEY, null);
    if (saved) return saved;
    const seeded = seedChats();
    writeJson(CHATS_KEY, seeded);
    return seeded;
  });
  const chatsRef = useRef(conversations);
  chatsRef.current = conversations;
  const userRef = useRef(user);
  userRef.current = user;

  /** Read the newest copy from storage first, so a write from another tab is never overwritten. */
  const mutateChats = (fn) => {
    const current = readJson(CHATS_KEY, chatsRef.current) || {};
    const next = fn(current);
    if (next === current) return;
    writeJson(CHATS_KEY, next);
    chatsRef.current = next;
    setConversations(next);
  };

  const sendChat = ({ exhibitorKey, from, sender, text }) => {
    const key = norm(exhibitorKey);
    if (!key || !text) return;
    const msg = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      from,
      sender,
      text,
      at: new Date().toISOString(),
      readAt: null,
    };
    mutateChats((cur) => ({ ...cur, [key]: [...(cur[key] || []), msg] }));
  };

  /** `reader` opens a thread: everything the OTHER side sent becomes "seen". */
  const markChatRead = (exhibitorKey, reader) => {
    const key = norm(exhibitorKey);
    const other = reader === 'admin' ? 'exhibitor' : 'admin';
    mutateChats((cur) => {
      const list = cur[key];
      if (!list || !list.some((m) => m.from === other && !m.readAt)) return cur;
      const now = new Date().toISOString();
      return { ...cur, [key]: list.map((m) => (m.from === other && !m.readAt ? { ...m, readAt: now } : m)) };
    });
  };

  const migrateChatKey = (oldKey, newKey) =>
    mutateChats((cur) => {
      if (!cur[oldKey]) return cur;
      const { [oldKey]: moved, ...rest } = cur;
      return { ...rest, [newKey]: [...(rest[newKey] || []), ...moved] };
    });

  // Another tab wrote a message: pick it up live and notify the person it was meant for.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== CHATS_KEY || !e.newValue) return;
      let next;
      try {
        next = JSON.parse(e.newValue);
      } catch {
        return;
      }
      const prev = chatsRef.current || {};
      const me = userRef.current;
      if (me) {
        const myKey = norm(me.email);
        const known = new Set(Object.values(prev).flat().map((m) => m.id));
        const fresh = Object.entries(next).flatMap(([k, list]) => list.filter((m) => !known.has(m.id)).map((m) => ({ ...m, k })));
        const hit =
          me.role === 'admin'
            ? fresh.find((m) => m.from === 'exhibitor')
            : me.role === 'exhibitor'
              ? fresh.find((m) => m.from === 'admin' && m.k === myKey)
              : null;
        if (hit) addNotification('New message', `${hit.sender}: ${hit.text.slice(0, 60)}`, me.role);
      }
      chatsRef.current = next;
      setConversations(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const userKey = user ? norm(user.email) : null;
  const adminUnreadByKey = {};
  Object.entries(conversations).forEach(([k, list]) => {
    const n = list.filter((m) => m.from === 'exhibitor' && !m.readAt).length;
    if (n) adminUnreadByKey[k] = n;
  });
  const adminUnreadChats = Object.values(adminUnreadByKey).reduce((a, b) => a + b, 0);
  const myUnreadChats = userKey ? (conversations[userKey] || []).filter((m) => m.from === 'admin' && !m.readAt).length : 0;
  const myRegistrations = (userKey && registrations[userKey]) || {};
  const registeredExpoIds = Object.keys(myRegistrations);
  const walletBalance = userKey ? wallets[userKey] ?? WALLET_START : 0;

  // Signed-in exhibitor ka profile
  const exhibitorProfile = (userKey && exhibitorProfiles[userKey]) || DEFAULT_EXHIBITOR_PROFILE;

  const setExhibitorProfile = (updater) => {
    if (!userKey) return;
    setExhibitorProfiles((map) => {
      const prev = map[userKey] || DEFAULT_EXHIBITOR_PROFILE;
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return { ...map, [userKey]: next };
    });
  };

  /** Signup ke waqt call hota hai (email explicitly dete hain kyunke user abhi set ho raha hota hai). */
  const createExhibitorProfile = (email, data) => {
    setExhibitorProfiles((map) => ({ ...map, [norm(email)]: { ...BLANK_EXHIBITOR_PROFILE, ...data } }));
  };

  // Seats left = total - pehle se booked - is browser ke registrations
  const getSeatsLeft = (expo) => {
    const newOnes = Object.values(registrations).filter((r) => expo.id in r).length;
    return Math.max(0, expo.seatsTotal - expo.seatsBooked - newOnes);
  };

  const addNotification = (title, detail, role = 'all') => {
    setNotifications((prev) => [
      { id: `notif-${Date.now()}`, title, detail, time: 'Just now', unread: true, role },
      ...prev,
    ]);
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const signIn = ({ email, name, role }) => {
    const profile = {
      id: `usr-${Date.now()}`,
      name: name || (role === 'admin' ? 'Marcus Sterling' : role === 'exhibitor' ? 'Maya Chen' : 'Elena Vance'),
      email,
      role, // 'attendee' | 'exhibitor' | 'admin'
    };
    setUser(profile);
    addNotification('Signed In', `Welcome back, ${profile.name} (${role.toUpperCase()}).`);
    return profile;
  };

  /** Sign in with email + password. Returns { ok, profile } or { ok: false, error }. */
  const login = async ({ email, password }) => {
    const accounts = await loadAccounts();
    const acc = accounts.find((a) => norm(a.email) === norm(email));
    if (!acc) return { ok: false, error: 'No account found with that email. Try Get Started to create one.' };
    if ((await hashPassword(acc.salt, password)) !== acc.passwordHash) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    const profile = publicProfile(acc);
    setUser(profile);
    addNotification('Signed In', `Welcome back, ${profile.name} (${profile.role.toUpperCase()}).`);
    return { ok: true, profile };
  };

  /** Create an account and sign in. */
  const register = async ({ name, email, password, role }) => {
    const accounts = await loadAccounts();
    if (accounts.some((a) => norm(a.email) === norm(email))) {
      return { ok: false, error: 'An account with this email already exists. Please sign in instead.' };
    }
    const salt = newSalt();
    const acc = {
      id: `acc-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      role,
      salt,
      passwordHash: await hashPassword(salt, password),
    };
    writeAccounts([...accounts, acc]);
    setUsers((prev) => [
      ...prev,
      {
        id: acc.id,
        name: acc.name,
        email: acc.email,
        role: role === 'admin' ? 'Admin / Organizer' : role === 'exhibitor' ? 'Exhibitor' : 'Attendee',
        // Exhibitor ko organizer approve karta hai, baaki sab seedha approved
        status: role === 'exhibitor' ? 'Pending' : 'Approved',
        joined: new Date().toISOString().slice(0, 10),
      },
    ]);
    const profile = publicProfile(acc);
    setUser(profile);
    addNotification('Account created', `Welcome to EventSphere, ${profile.name}.`);
    return { ok: true, profile };
  };

  /** Update the signed-in user's name and/or email. */
  const updateProfile = async ({ name, email, phone }) => {
    if (!user) return { ok: false, error: 'You are not signed in.' };
    const invalid = validateName(name) || validateEmail(email) || validatePhone(phone);
    if (invalid) return { ok: false, error: invalid };
    const accounts = await loadAccounts();
    const idx = accounts.findIndex((a) => norm(a.email) === norm(user.email));
    if (idx === -1) return { ok: false, error: 'Account not found. Please sign out and sign in again.' };
    if (accounts.some((a, i) => i !== idx && norm(a.email) === norm(email))) {
      return { ok: false, error: 'That email is already used by another account.' };
    }
    const next = { ...accounts[idx], name: name.trim(), email: email.trim(), phone: phone === undefined ? accounts[idx].phone : clean(phone) };
    const list = [...accounts];
    list[idx] = next;
    writeAccounts(list);
    const profile = publicProfile(next);
    const oldKey = norm(user.email);
    const newKey = norm(profile.email);
    if (oldKey !== newKey) {
      const move = (prev) => {
        if (!(oldKey in prev)) return prev;
        const { [oldKey]: value, ...rest } = prev;
        return { ...rest, [newKey]: value };
      };
      setRegistrations(move);
      setWallets(move);
      setExhibitorProfiles(move);
      migrateChatKey(oldKey, newKey);
      // Exhibitor ki requests aur published exhibitions bhi naye email se judi rahein
      setApplications((prev) => prev.map((a) => (norm(a.email) === oldKey ? { ...a, email: profile.email } : a)));
      setExpos((prev) => prev.map((x) => (norm(x.exhibitorEmail) === oldKey ? { ...x, exhibitorEmail: profile.email } : x)));
    }
    setUser(profile);
    setUsers((prev) =>
      prev.map((u) => (norm(u.email) === norm(user.email) ? { ...u, name: profile.name, email: profile.email } : u))
    );
    addNotification('Profile updated', 'Your account details were saved.');
    return { ok: true, profile };
  };

  /** Change the signed-in user's password (current password required). */
  /** Signed-in user ki profile photo (chhoti data URL) save karta hai; '' se photo hat jati hai. */
  const updatePhoto = async (photo) => {
    if (!user) return { ok: false, error: 'You are not signed in.' };
    const accounts = await loadAccounts();
    const idx = accounts.findIndex((a) => norm(a.email) === norm(user.email));
    if (idx === -1) return { ok: false, error: 'Account not found. Please sign out and sign in again.' };
    const list = [...accounts];
    list[idx] = { ...accounts[idx], photo };
    writeAccounts(list);
    setUser(publicProfile(list[idx]));
    return { ok: true };
  };

  /** Kisi bhi user ki profile photo (exhibition ke saath dikhane ke liye). */
  const getPhoto = (email) => (email ? (readAccounts() || []).find((a) => norm(a.email) === norm(email))?.photo || '' : '');

  const changePassword = async ({ current, next }) => {
    if (!user) return { ok: false, error: 'You are not signed in.' };
    const weak = validateNewPassword(next);
    if (weak) return { ok: false, error: weak };
    const accounts = await loadAccounts();
    const idx = accounts.findIndex((a) => norm(a.email) === norm(user.email));
    if (idx === -1) return { ok: false, error: 'Account not found. Please sign out and sign in again.' };
    const acc = accounts[idx];
    if ((await hashPassword(acc.salt, current)) !== acc.passwordHash) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    const salt = newSalt();
    const list = [...accounts];
    list[idx] = { ...acc, salt, passwordHash: await hashPassword(salt, next) };
    writeAccounts(list);
    addNotification('Password changed', 'Your password was updated.');
    return { ok: true };
  };

  const signOut = () => {
    setUser(null);
  };

  const registerForExpo = (expoId) => {
    const expo = expos.find((e) => e.id === expoId);
    if (!userKey) return { ok: false, error: 'Please sign in to register.' };
    if (!expo) return { ok: false, error: 'Event not found.' };
    if (expoId in myRegistrations) return { ok: false, error: 'You are already registered.' };
    if (getSeatsLeft(expo) <= 0) return { ok: false, error: 'This event is sold out.' };
    const price = getPrice(expo);
    if (price > walletBalance) {
      return { ok: false, error: `Not enough balance. You need $${price}, wallet has $${walletBalance}.` };
    }
    setRegistrations((prev) => ({ ...prev, [userKey]: { ...prev[userKey], [expoId]: price } }));
    if (price > 0) setWallets((prev) => ({ ...prev, [userKey]: walletBalance - price }));
    addNotification(
      'Expo Registration Confirmed',
      price > 0 ? `$${price} paid. Pass issued for ${expo.title}.` : `Free pass issued for ${expo.title}.`
    );
    return { ok: true };
  };

  const cancelRegistration = (expoId) => {
    if (!userKey || !(expoId in myRegistrations)) return;
    const refund = myRegistrations[expoId];
    setRegistrations((prev) => {
      const mine = { ...prev[userKey] };
      delete mine[expoId];
      return { ...prev, [userKey]: mine };
    });
    if (refund > 0) setWallets((prev) => ({ ...prev, [userKey]: walletBalance + refund }));
    addNotification('Registration Cancelled', refund > 0 ? `$${refund} refunded to your wallet.` : 'Your pass was cancelled.');
  };

  const toggleBookmarkExpo = (expoId) => {
    setBookmarkedExpoIds((prev) => (prev.includes(expoId) ? prev.filter((id) => id !== expoId) : [...prev, expoId]));
  };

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

  const toggleBookmarkSession = (sessionId) => {
    setBookmarkedSessionIds((prev) =>
      prev.includes(sessionId) ? prev.filter((id) => id !== sessionId) : [...prev, sessionId]
    );
  };

  // Exhibitor Actions
  const reserveBooth = (boothId, companyName = exhibitorProfile.companyName) => {
    setBooths((prev) =>
      prev.map((b) =>
        b.id === boothId && b.status === 'Available'
          ? { ...b, status: 'Reserved', exhibitorName: `${companyName} (Reserved)` }
          : b
      )
    );
    setExhibitorProfile((prev) => ({ ...prev, assignedBoothId: boothId }));
    addNotification('Booth Reserved', `${companyName} placed a reservation hold on Booth ${boothId}.`, 'exhibitor');
  };

  const submitExpoApplication = (payload) => {
    const newApp = {
      id: `app-${Date.now()}`,
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'Pending',
      documents: ['Company_Profile_2026.pdf'],
      ...payload,
    };
    setApplications((prev) => [newApp, ...prev]);
    addNotification('Application Submitted', `Applied for ${payload.expoName}.`, 'admin');
    return { ok: true };
  };

  /** Booth + date par pehle se pending/approved exhibitions ke time slots (cascade ke liye). */
  const getTakenSlots = (boothId, date) =>
    applications
      .filter(
        (a) =>
          a.kind === 'exhibition' &&
          a.boothId === boothId &&
          a.date === date &&
          a.status !== 'Rejected' &&
          a.status !== 'Completed'
      )
      .map((a) => a.timeSlot);

  /** "Register Exhibitions" modal submit. Admin approve karega to Events par publish hoga. */
  const submitExhibition = (payload) => {
    const topic = clean(payload.topic);
    const description = clean(payload.description);
    const invalid =
      validateText(topic, { label: 'Topic', min: 3 }) ||
      validateText(description, { label: 'Description', max: LIMITS.description });
    if (invalid) return { ok: false, error: invalid };
    if (countWords(description) < 10) return { ok: false, error: 'Description needs at least 10 words.' };
    if (!String(payload.poster || '').startsWith('data:image/jpeg;base64,')) {
      return { ok: false, error: 'Please upload the official poster.' };
    }
    if (payload.fee === 'Paid' && Number(payload.feeAmount) > 10000) {
      return { ok: false, error: 'Fee cannot be more than $10,000.' };
    }
    if (payload.fee === 'Paid' && !(Number(payload.feeAmount) > 0)) {
      return { ok: false, error: 'Enter the fee amount for a paid exhibition.' };
    }
    const seats = Number(payload.seats);
    if (!Number.isInteger(seats) || seats < MIN_EXHIBITION_SEATS || seats > MAX_SEATS) {
      return { ok: false, error: `Seats must be a whole number between ${MIN_EXHIBITION_SEATS} and ${MAX_SEATS}.` };
    }
    const booth = booths.find((b) => b.id === payload.boothId);
    if (!booth || booth.status !== 'Available') return { ok: false, error: 'That booth is no longer available.' };
    if (!payload.date) return { ok: false, error: 'Please select a date.' };
    if (!TIME_SLOTS.includes(payload.timeSlot)) return { ok: false, error: 'Please select a time slot.' };
    if (getTakenSlots(payload.boothId, payload.date).includes(payload.timeSlot)) {
      return { ok: false, error: 'That time slot was just taken. Pick another.' };
    }
    const newApp = {
      id: `app-${Date.now()}`,
      kind: 'exhibition',
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'Pending',
      companyName: exhibitorProfile.companyName,
      contactName: user?.name || 'Booth Lead',
      email: user?.email || '',
      category: exhibitorProfile.category,
      city: exhibitorProfile.city,
      topic,
      description,
      type: payload.type,
      seats,
      poster: payload.poster,
      fee: payload.fee,
      feeAmount: payload.fee === 'Paid' ? Number(payload.feeAmount) : 0,
      boothId: booth.id,
      date: payload.date,
      timeSlot: payload.timeSlot,
      // Purane screens (admin queue, stubs) in fields ko padhte hain
      expoName: topic,
      preferredBooth: booth.id,
      boothSize: booth.size,
      documents: [],
      notes: description,
    };
    setApplications((prev) => [newApp, ...prev]);
    // Booth pending ke dauran Reserved (hold) rehta hai
    setBooths((prev) =>
      prev.map((b) =>
        b.id === booth.id ? { ...b, status: 'Reserved', exhibitorName: `${newApp.companyName} (Hold)` } : b
      )
    );
    addNotification('Exhibition Submitted', `${newApp.companyName} requested Booth ${booth.id} for "${topic}".`, 'admin');
    return { ok: true };
  };

  const sendExhibitorMessage = (channel, text) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        channel,
        sender: exhibitorProfile.companyName,
        text,
        time: 'Just now',
        fromMe: true,
      },
    ]);
  };

  // Admin / Organizer Actions
  const createExpo = (expoData) => {
    const created = {
      id: `expo-${Date.now()}`,
      seatsBooked: 0,
      exhibitorsCount: 0,
      boothsTotal: Number(expoData.boothsTotal) || 80,
      boothsBooked: 0,
      highlights: ['Keynote Stage', 'Exhibitor Pavilion'],
      ...expoData,
      seatsTotal: clampSeats(expoData.seatsTotal ?? DEFAULT_SEATS),
    };
    setExpos((prev) => [created, ...prev]);
    addNotification('Expo Created', `${created.title} published to public directory.`, 'admin');
  };

  const updateExpo = (id, updates) => {
    setExpos((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, ...updates, seatsTotal: clampSeats(updates.seatsTotal ?? e.seatsTotal) } : e
      )
    );
  };

  const deleteExpo = (id) => {
    setExpos((prev) => prev.filter((e) => e.id !== id));
  };

  const reviewApplication = (appId, decision, assignBoothId) => {
    const targetApp = applications.find((a) => a.id === appId);
    if (!targetApp) return;

    // ---- Exhibition registration (Exhibitor portal ke "Register Exhibitions" modal se) ----
    if (targetApp.kind === 'exhibition') {
      if (targetApp.status !== 'Pending') return; // Decision ek hi baar
      if (decision === 'Approved') {
        // Approve hote hi form ki details Events (/events aur /events/:id) par publish ho jati hain
        const booth = booths.find((b) => b.id === targetApp.boothId);
        const expoId = `expo-${Date.now()}`;
        const priceLabel =
          targetApp.fee === 'Paid' && Number(targetApp.feeAmount) > 0
            ? `$${Number(targetApp.feeAmount)} Delegate Pass`
            : 'Complimentary Trade Pass';
        const published = {
          id: expoId,
          title: targetApp.topic,
          subtitle: `${targetApp.type} by ${targetApp.companyName} · ${targetApp.timeSlot}`,
          category: targetApp.category || 'Exhibition',
          date: formatDate(targetApp.date),
          isoDate: targetApp.date,
          timeSlot: targetApp.timeSlot,
          venue: `Booth ${targetApp.boothId}${booth?.floor ? ` · ${booth.floor}` : ''}`,
          city: targetApp.city || '',
          image: '/images/expo-summit-hall.jpg',
          seatsTotal: clampSeats(targetApp.seats),
          seatsBooked: 0,
          exhibitorsCount: 1,
          boothsTotal: 1,
          boothsBooked: 1,
          ticketPrice: priceLabel,
          description: targetApp.description,
          poster: targetApp.poster || '',
          highlights: [targetApp.type, `Booth ${targetApp.boothId}`, targetApp.companyName],
          type: targetApp.type,
          fee: targetApp.fee,
          boothId: targetApp.boothId,
          floor: booth?.floor || '',
          exhibitorName: targetApp.companyName,
          exhibitorEmail: targetApp.email || '',
          applicationId: targetApp.id,
        };
        setExpos((prev) => [published, ...prev]);
        setApplications((prev) =>
          prev.map((a) => (a.id === appId ? { ...a, status: 'Approved', expoId, expoName: targetApp.topic } : a))
        );
        setBooths((prev) =>
          prev.map((b) =>
            b.id === targetApp.boothId ? { ...b, status: 'Booked', exhibitorName: targetApp.companyName } : b
          )
        );
        addNotification('Exhibition Approved', `"${targetApp.topic}" is now live on the Events page.`, 'exhibitor');
      } else {
        setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, status: decision } : a)));
        // Reject par booth wapas Available ho jata hai
        setBooths((prev) =>
          prev.map((b) =>
            b.id === targetApp.boothId && b.status === 'Reserved'
              ? { ...b, status: 'Available', exhibitorName: null }
              : b
          )
        );
        addNotification('Exhibition Rejected', `"${targetApp.topic}" was not approved.`, 'exhibitor');
      }
      addNotification(`Application ${decision}`, `${targetApp.companyName} was marked ${decision}.`, 'admin');
      return;
    }

    // ---- Purani (signup / become-an-exhibitor) applications ----
    setApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? { ...a, status: decision, preferredBooth: assignBoothId || a.preferredBooth }
          : a
      )
    );
    const boothToUse = assignBoothId || targetApp?.preferredBooth;
    if (decision === 'Approved' && boothToUse) {
      setBooths((prev) =>
        prev.map((b) =>
          b.id === boothToUse
            ? { ...b, status: 'Booked', exhibitorName: targetApp?.companyName || 'Approved Exhibitor' }
            : b
        )
      );
    }
    if (targetApp) syncExhibitorForRequest(targetApp, decision);
    addNotification(
      `Application ${decision}`,
      `${targetApp?.companyName || 'Exhibitor'} was marked ${decision}.`,
      'admin'
    );
  };

  /** Become-an-exhibitor request ka faisla: Exhibitors list aur user ka status saath update hota hai. */
  const syncExhibitorForRequest = (app, decision) => {
    const key = norm(app.email);
    if (key) {
      setUsers((prev) => prev.map((u) => (norm(u.email) === key ? { ...u, status: decision } : u)));
    }
    if (decision === 'Approved') {
      setExhibitors((prev) =>
        prev.some((e) => norm(e.email) === key)
          ? prev
          : [
              ...prev,
              {
                id: `exh-${app.id}`,
                requestId: app.id,
                name: app.companyName,
                image: '/images/hero-auditorium.jpg',
                tagline: app.category || 'New exhibitor',
                category: app.category || 'General',
                expoId: app.expoId || '',
                expoName: app.expoName || '',
                boothId: '',
                hall: '',
                country: app.country || '',
                city: app.city || '',
                website: app.website || '',
                email: app.email || '',
                verified: true,
                description: app.notes || '',
                products: [],
                staff: app.contactName ? [{ name: app.contactName, role: 'Booth Lead' }] : [],
              },
            ]
      );
    } else {
      setExhibitors((prev) => prev.filter((e) => e.requestId !== app.id));
    }
  };

  /** Exhibitor Requests page: Approved / Rejected / Pending (kabhi bhi badal sakte hain). */
  const setRequestStatus = (appId, status) => {
    const app = applications.find((a) => a.id === appId);
    if (!app || app.kind === 'exhibition') return;
    setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, status } : a)));
    syncExhibitorForRequest(app, status);
    addNotification(`Exhibitor request ${status.toLowerCase()}`, `${app.companyName} was marked ${status}.`, 'admin');
  };

  /** Admin > Exhibition Request: request delete. Publish hui event hat jati hai aur booth free ho jata hai. */
  const deleteApplication = (appId) => {
    const app = applications.find((a) => a.id === appId);
    if (!app || app.kind !== 'exhibition') return;
    setApplications((prev) => prev.filter((a) => a.id !== appId));
    setExpos((prev) => prev.filter((e) => e.applicationId !== appId));
    // Sirf Pending / Approved request booth ko rok kar rakhti hai
    if (app.status === 'Pending' || app.status === 'Approved') {
      setBooths((prev) =>
        prev.map((b) =>
          b.id === app.boothId ? { ...b, status: 'Available', exhibitorId: null, exhibitorName: null } : b
        )
      );
    }
    addNotification('Exhibition request deleted', `"${app.topic}" by ${app.companyName} was removed.`, 'admin');
  };

  /** Jo exhibition khatam ho gayi: Events se hata do, booth aur date/slot free kar do. */
  const completeExhibition = (expoId) => {
    const expo = expos.find((e) => e.id === expoId);
    if (!expo) return;
    setExpos((prev) => prev.filter((e) => e.id !== expoId));
    if (expo.applicationId) {
      setApplications((prev) => prev.map((a) => (a.id === expo.applicationId ? { ...a, status: 'Completed' } : a)));
    }
    const boothStillUsed = expos.some((e) => e.id !== expoId && e.boothId && e.boothId === expo.boothId);
    if (expo.boothId && !boothStillUsed) {
      setBooths((prev) =>
        prev.map((b) =>
          b.id === expo.boothId ? { ...b, status: 'Available', exhibitorId: null, exhibitorName: null } : b
        )
      );
    }
    addNotification('Exhibition completed', `"${expo.title}" finished. Booth ${expo.boothId} and its slot are free again.`, 'admin');
  };

  // Har 30 second mein check: jis exhibition ka date + time slot guzar gaya wo complete ho jati hai
  useEffect(() => {
    const sweep = () => {
      const now = getNow();
      expos
        .filter((e) => e.applicationId && isExhibitionOver(e.isoDate, e.timeSlot, now))
        .forEach((e) => completeExhibition(e.id));
    };
    sweep();
    const timer = setInterval(sweep, 30000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expos]);

  // Contact page ki leads
  const addContactLead = (data) => {
    const lead = {
      id: `lead-${Date.now()}`,
      ticketId: data.ticketId || `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      name: data.name.trim(),
      email: data.email.trim(),
      category: data.category,
      subject: data.subject.trim(),
      message: data.message.trim(),
      submittedAt: new Date().toISOString(),
      status: 'Unread',
    };
    setContactLeads((prev) => [lead, ...prev]);
    addNotification('New contact lead', `${lead.name}: ${lead.subject}`, 'admin');
    return lead;
  };

  const setContactLeadRead = (leadId, read = true) => {
    setContactLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: read ? 'Read' : 'Unread' } : l)));
  };

  const deleteContactLead = (leadId) => {
    setContactLeads((prev) => prev.filter((l) => l.id !== leadId));
  };

  // Attendees / users
  const updateUserStatus = (userId, status) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status } : u)));
  };

  const deleteUser = async (userId) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return { ok: false, error: 'User not found.' };
    if (user && norm(user.email) === norm(target.email)) {
      return { ok: false, error: 'You cannot delete the account you are signed in with.' };
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    // Login account bhi hata do taake wo dobara sign in na kar sake
    const accounts = await loadAccounts();
    writeAccounts(accounts.filter((a) => norm(a.email) !== norm(target.email)));
    addNotification('User deleted', `${target.name} was removed from the platform.`, 'admin');
    return { ok: true };
  };

  const updateBoothStatus = (boothId, status, exhibitorName) => {
    setBooths((prev) =>
      prev.map((b) =>
        b.id === boothId
          ? {
              ...b,
              status,
              exhibitorName: status === 'Available' ? null : exhibitorName || b.exhibitorName || 'Allocated Space',
            }
          : b
      )
    );
  };

  const createSession = (sessionData) => {
    const created = {
      id: `ses-${Date.now()}`,
      registeredCount: 0,
      capacity: Number(sessionData.capacity) || 150,
      ...sessionData,
    };
    setSessions((prev) => [created, ...prev]);
    addNotification('Session Scheduled', `"${created.title}" added to program.`, 'admin');
  };

  const updateSession = (id, updates) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const resolveTicket = (ticketId) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: 'Resolved' } : t))
    );
  };

  const updateUserRole = (userId, role) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
  };

  return (
    <AppStateContext.Provider
      value={{
        user,
        signIn,
        login,
        register,
        updateProfile,
        changePassword,
        updatePhoto,
        getPhoto,
        signOut,
        expos,
        createExpo,
        updateExpo,
        deleteExpo,
        exhibitors,
        setExhibitors,
        booths,
        reserveBooth,
        updateBoothStatus,
        sessions,
        createSession,
        updateSession,
        applications,
        submitExpoApplication,
        submitExhibition,
        getTakenSlots,
        reviewApplication,
        deleteApplication,
        setRequestStatus,
        completeExhibition,
        contactLeads,
        addContactLead,
        setContactLeadRead,
        deleteContactLead,
        updateUserStatus,
        deleteUser,
        notifications,
        addNotification,
        markAllNotificationsRead,
        registeredExpoIds,
        registerForExpo,
        cancelRegistration,
        getSeatsLeft,
        walletBalance,
        bookmarkedExpoIds,
        toggleBookmarkExpo,
        registeredSessionIds,
        toggleSessionRegistration,
        bookmarkedSessionIds,
        toggleBookmarkSession,
        exhibitorProfile,
        exhibitorProfiles,
        setExhibitorProfile,
        createExhibitorProfile,
        messages,
        sendExhibitorMessage,
        conversations,
        sendChat,
        markChatRead,
        adminUnreadByKey,
        adminUnreadChats,
        myUnreadChats,
        users,
        updateUserRole,
        tickets,
        resolveTicket,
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