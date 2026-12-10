import { createContext, useContext, useEffect, useState } from 'react';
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

const AUTH_STORAGE_KEY = 'eventsphere_auth_user';
const BOOKMARKS_STORAGE_KEY = 'eventsphere_bookmarks';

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
  const [users, setUsers] = useState(INITIAL_USERS);
  const [tickets, setTickets] = useState(INITIAL_SUPPORT_TICKETS);

  const [registeredExpoIds, setRegisteredExpoIds] = useState(['expo-1']);
  const [registeredSessionIds, setRegisteredSessionIds] = useState(['ses-1']);
  const [bookmarkedSessionIds, setBookmarkedSessionIds] = useState(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : ['ses-1', 'ses-3'];
    } catch {
      return ['ses-1', 'ses-3'];
    }
  });

  // Exhibitor self-profile mock state (for Exhibitor Dashboard)
  const [exhibitorProfile, setExhibitorProfile] = useState({
    companyName: 'Vanguard Robotics Corp',
    tagline: 'Autonomous Warehouse & Assembly Cobots',
    category: 'Industrial & Robotics',
    website: 'https://vanguard-robotics.example.com',
    description:
      'Engineering precision 6-axis collaborative robots and vision-guided palletizing systems deployed across 400+ manufacturing plants worldwide.',
    logoInitials: 'VR',
    assignedBoothId: 'A-101',
    products: INITIAL_EXHIBITORS[0].products,
    staff: INITIAL_EXHIBITORS[0].staff,
    documents: [
      { id: 'doc-1', name: 'Trade_License_2026.pdf', type: 'Business License', status: 'Verified' },
      { id: 'doc-2', name: 'Electrical_Load_Spec.pdf', type: 'Safety & Power', status: 'Verified' },
    ],
  });

  const [messages, setMessages] = useState([
    {
      id: 'msg-1',
      channel: 'Organizer Desk',
      sender: 'Marcus Sterling (Organizer)',
      text: 'Your 3-phase 63A floor power drop at Booth A-101 is scheduled for Oct 17 morning.',
      time: '10:20 AM',
      fromMe: false,
    },
    {
      id: 'msg-2',
      channel: 'Neighbor: Aurelia MedSystems (A-104)',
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

  const signOut = () => {
    setUser(null);
  };

  const toggleExpoRegistration = (expoId) => {
    setRegisteredExpoIds((prev) => {
      const exists = prev.includes(expoId);
      const next = exists ? prev.filter((id) => id !== expoId) : [...prev, expoId];
      if (!exists) {
        const expo = expos.find((e) => e.id === expoId);
        addNotification('Expo Registration Confirmed', `Pass issued for ${expo?.title || 'Expo'}.`);
      }
      return next;
    });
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
      attendeesCount: '0+',
      exhibitorsCount: 0,
      boothsTotal: Number(expoData.boothsTotal) || 80,
      boothsBooked: 0,
      highlights: ['Keynote Stage', 'Exhibitor Pavilion'],
      ...expoData,
    };
    setExpos((prev) => [created, ...prev]);
    addNotification('Expo Created', `${created.title} published to public directory.`, 'admin');
  };

  const updateExpo = (id, updates) => {
    setExpos((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
  };

  const deleteExpo = (id) => {
    setExpos((prev) => prev.filter((e) => e.id !== id));
  };

  const reviewApplication = (appId, decision, assignBoothId) => {
    setApplications((prev) =>
      prev.map((a) =>
        a.id === appId
          ? { ...a, status: decision, preferredBooth: assignBoothId || a.preferredBooth }
          : a
      )
    );
    const targetApp = applications.find((a) => a.id === appId);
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
    addNotification(
      `Application ${decision}`,
      `${targetApp?.companyName || 'Exhibitor'} was marked ${decision}.`,
      'admin'
    );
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
        reviewApplication,
        notifications,
        addNotification,
        markAllNotificationsRead,
        registeredExpoIds,
        toggleExpoRegistration,
        registeredSessionIds,
        toggleSessionRegistration,
        bookmarkedSessionIds,
        toggleBookmarkSession,
        exhibitorProfile,
        setExhibitorProfile,
        messages,
        sendExhibitorMessage,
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
