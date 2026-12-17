import {
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  Lock,
  MessageSquare,
  Send,
  Settings,
  User,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/common/StatusBadge';
import DashboardLayout from '../../components/layout/DashboardLayout';
import ExhibitorHome from '../../components/portal/ExhibitorHome';
import RegisterExhibitionModal from '../../components/portal/RegisterExhibitionModal';
import { formatDate } from '../../config/exhibitions';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { chatKey, chatTime } from '../../utils/chat';
import { clean, rateLimit, validateText, validateWebsite } from '../../utils/validation';
import { EXHIBITION_CATEGORIES } from '../../data/mockData';

// Main sidebar links
const EXHIBITOR_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
  { id: 'exhibitions', label: 'Exhibitions', icon: ClipboardCheck, group: 'Expo' },
  { id: 'messages', label: 'Messages', icon: MessageSquare, group: 'Communicate' },
];

// Sidebar ke bottom mein pinned links
const EXHIBITOR_BOTTOM_NAV = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function ExhibitorDashboard() {
  const { theme } = useTheme();
  const {
    user,
    applications,
    exhibitorProfile,
    setExhibitorProfile,
    updateProfile,
    messages,
    sendExhibitorMessage,
    conversations,
    sendChat,
    markChatRead,
    myUnreadChats,
  } = useAppState();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Profile page: personal info aur company info ke alag drafts
  const [personal, setPersonal] = useState({ name: user?.name || '', email: user?.email || '' });
  const [personalMsg, setPersonalMsg] = useState(null); // { ok, text }
  const [personalBusy, setPersonalBusy] = useState(false);
  const [company, setCompany] = useState(exhibitorProfile);
  const [companySaved, setCompanySaved] = useState(false);

  useEffect(() => {
    setPersonal({ name: user?.name || '', email: user?.email || '' });
  }, [user?.name, user?.email]);

  useEffect(() => {
    setCompany(exhibitorProfile);
  }, [exhibitorProfile]);

  const [registerOpen, setRegisterOpen] = useState(false);
  const [activeChannel, setActiveChannel] = useState('Organizer Desk');
  const [msgText, setMsgText] = useState('');
  const chatScrollRef = useRef(null);

  // Organizer Desk is a real shared thread (the organizer sees it in Admin > Messages).
  const myKey = chatKey(user?.email);
  const organizerThread = (conversations[myKey] || []).map((m) => ({
    id: m.id,
    sender: m.from === 'admin' ? m.sender : exhibitorProfile.companyName,
    text: m.text,
    time: chatTime(m.at),
    fromMe: m.from === 'exhibitor',
    seen: Boolean(m.readAt),
  }));
  const threadMessages = activeChannel === 'Organizer Desk' ? organizerThread : messages.filter((m) => m.channel === activeChannel);

  useEffect(() => {
    if (activeTab === 'messages' && activeChannel === 'Organizer Desk' && myKey) markChatRead(myKey, 'exhibitor');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, activeChannel, conversations, myKey]);

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [threadMessages.length, activeChannel, activeTab]);

  const navItems = EXHIBITOR_NAV.map((i) => (i.id === 'messages' && myUnreadChats > 0 ? { ...i, badge: myUnreadChats } : i));

  const firstName = (user?.name || 'Maya Chen').split(' ')[0];
  const myExhibitions = applications.filter(
    (a) => a.kind === 'exhibition' && String(a.email || '').toLowerCase() === String(user?.email || '').toLowerCase()
  );
  const documents = exhibitorProfile.documents || [];

  // Category list mein custom ("Other") category bhi dikhao
  const categoryNames = EXHIBITION_CATEGORIES.map((c) => c.name);
  if (company.category && !categoryNames.includes(company.category)) categoryNames.push(company.category);

  const handleSavePersonal = async (e) => {
    e.preventDefault();
    setPersonalBusy(true);
    setPersonalMsg(null);
    const res = await updateProfile(personal);
    setPersonalBusy(false);
    setPersonalMsg(res.ok ? { ok: true, text: 'Personal info saved.' } : { ok: false, text: res.error });
  };

  const handleSaveCompany = (e) => {
    e.preventDefault();
    const invalid =
      validateText(company.companyName, { label: 'Company name', min: 2 }) ||
      validateText(company.tagline, { label: 'Tagline', max: 120, required: false }) ||
      validateWebsite(company.website) ||
      validateText(company.description, { label: 'Description', max: 1000, required: false });
    if (invalid) {
      window.alert(invalid);
      return;
    }
    // City aur country locked hain, sirf baqi fields save hoti hain
    setExhibitorProfile((prev) => ({
      ...prev,
      companyName: clean(company.companyName),
      tagline: clean(company.tagline),
      category: company.category,
      website: clean(company.website),
      description: clean(company.description),
    }));
    setCompanySaved(true);
    setTimeout(() => setCompanySaved(false), 2500);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!clean(msgText)) return;
    const invalid = validateText(msgText, { label: 'Message', max: 500 });
    if (invalid || !rateLimit('portal-chat', 20, 60 * 1000).ok) {
      window.alert(invalid || 'You are sending messages too quickly. Please wait a minute.');
      return;
    }
    if (activeChannel === 'Organizer Desk') {
      sendChat({ exhibitorKey: myKey, from: 'exhibitor', sender: exhibitorProfile.companyName, text: clean(msgText) });
    } else {
      sendExhibitorMessage(activeChannel, clean(msgText));
    }
    setMsgText('');
  };

  const labelCls = 'block text-xs font-medium text-zinc-300 mb-1.5';
  const inputCls = `w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`;
  const lockedCls = `${inputCls} opacity-60 cursor-not-allowed`;

  return (
    <DashboardLayout
      roleTitle="Exhibitor Portal"
      defaultDisplayName="Maya Chen"
      defaultRoleSubtitle={exhibitorProfile.companyName}
      navItems={navItems}
      bottomNavItems={EXHIBITOR_BOTTOM_NAV}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {/* TAB: DASHBOARD */}
      {activeTab === 'dashboard' && <ExhibitorHome name={firstName} onNavigate={setActiveTab} />}

      {/* TAB: PROFILE (personal info + company info + registration document) */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          {/* Personal information: editable */}
          <form onSubmit={handleSavePersonal} className={`rounded-2xl border p-6 sm:p-8 space-y-5 ${theme.cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div className="flex items-center gap-4">
                <img
                  src="/images/avatar-ravi.jpg"
                  alt={user?.name || 'Profile'}
                  className="w-16 h-16 rounded-2xl object-cover border border-white/20"
                />
                <div>
                  <h2 className="text-xl font-bold text-white">Personal Information</h2>
                  <p className="text-xs text-zinc-400">Your own account details. You can edit these.</p>
                </div>
              </div>
              {personalMsg && (
                <span
                  className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border ${
                    personalMsg.ok
                      ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/35'
                      : 'text-rose-300 bg-rose-500/15 border-rose-500/35'
                  }`}
                >
                  {personalMsg.ok && <CheckCircle2 className="w-4 h-4" />} {personalMsg.text}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Full Name</label>
                <input
                  type="text"
                  required
                  value={personal.name}
                  onChange={(e) => setPersonal((p) => ({ ...p, name: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Email Address</label>
                <input
                  type="email"
                  required
                  value={personal.email}
                  onChange={(e) => setPersonal((p) => ({ ...p, email: e.target.value }))}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={personalBusy}
                className={`px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-60 ${theme.primaryBtnClass}`}
              >
                {personalBusy ? 'Saving...' : 'Save Personal Info'}
              </button>
            </div>
          </form>

          {/* Company information: city & country locked */}
          <form onSubmit={handleSaveCompany} className={`rounded-2xl border p-6 sm:p-8 space-y-5 ${theme.cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <h2 className="text-xl font-bold text-white">Company Information</h2>
                <p className="text-xs text-zinc-400">Shown on your public exhibitor profile. City and country cannot be changed.</p>
              </div>
              {companySaved && (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300 bg-emerald-500/15 border border-emerald-500/35 px-3 py-1.5 rounded-full">
                  <CheckCircle2 className="w-4 h-4" /> Company Info Saved
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Company Name</label>
                <input
                  type="text"
                  value={company.companyName}
                  onChange={(e) => setCompany((p) => ({ ...p, companyName: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Tagline</label>
                <input
                  type="text"
                  value={company.tagline}
                  onChange={(e) => setCompany((p) => ({ ...p, tagline: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Industry Category</label>
                <select
                  value={company.category}
                  onChange={(e) => setCompany((p) => ({ ...p, category: e.target.value }))}
                  className={inputCls}
                >
                  {categoryNames.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Website</label>
                <input
                  type="text"
                  value={company.website}
                  onChange={(e) => setCompany((p) => ({ ...p, website: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={`${labelCls} inline-flex items-center gap-1.5`}>
                  Country <Lock className="w-3 h-3 text-zinc-500" />
                </label>
                <input type="text" value={exhibitorProfile.country || ''} readOnly disabled className={lockedCls} />
              </div>
              <div>
                <label className={`${labelCls} inline-flex items-center gap-1.5`}>
                  City <Lock className="w-3 h-3 text-zinc-500" />
                </label>
                <input type="text" value={exhibitorProfile.city || ''} readOnly disabled className={lockedCls} />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Description</label>
                <textarea
                  rows={4}
                  value={company.description}
                  onChange={(e) => setCompany((p) => ({ ...p, description: e.target.value }))}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" className={`px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer ${theme.primaryBtnClass}`}>
                Save Company Info
              </button>
            </div>
          </form>

          {/* Registration document submitted in the Become an Exhibitor form */}
          <section className={`rounded-2xl border p-6 sm:p-8 space-y-4 ${theme.cardClass}`}>
            <div>
              <h2 className="text-xl font-bold text-white">Registration Document</h2>
              <p className="text-xs text-zinc-400">Uploaded when you signed up as an exhibitor.</p>
            </div>
            {documents.length === 0 ? (
              <p className={`text-sm ${theme.textMutedClass}`}>No document on file.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {documents.map((doc) => (
                  <div key={doc.id} className="p-4 rounded-xl bg-black/25 border border-white/10 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className={`w-4 h-4 shrink-0 ${theme.accentTextClass}`} />
                      <div className="min-w-0">
                        <div className="font-semibold text-white truncate">{doc.name}</div>
                        <div className="text-zinc-400">{doc.type}</div>
                      </div>
                    </div>
                    <StatusBadge status={doc.status} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB: EXHIBITIONS */}
      {activeTab === 'exhibitions' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">Exhibitions</h2>
              <p className={`text-sm mt-1 ${theme.textMutedClass}`}>
                Register a workshop or event. Once the organizer approves it, it appears on the Events page.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRegisterOpen(true)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer ${theme.primaryBtnClass}`}
            >
              <CalendarPlus className="w-4 h-4" /> Register Exhibitions
            </button>
          </div>

          <div className={`rounded-2xl border p-6 ${theme.cardClass}`}>
            <h3 className="text-lg font-bold text-white mb-4">My Exhibitions</h3>
            {myExhibitions.length === 0 ? (
              <p className={`text-sm ${theme.textMutedClass}`}>
                You have not registered any exhibitions yet. Use “Register Exhibitions” to add your first one.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-zinc-400 border-b border-white/10">
                    <tr>
                      <th className="pb-2.5">Topic</th>
                      <th className="pb-2.5">Type</th>
                      <th className="pb-2.5">Fee</th>
                      <th className="pb-2.5">Booth</th>
                      <th className="pb-2.5">Date</th>
                      <th className="pb-2.5">Time slot</th>
                      <th className="pb-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {myExhibitions.map((ex) => (
                      <tr key={ex.id}>
                        <td className="py-3 pr-3 font-medium text-white">
                          {ex.status === 'Approved' && ex.expoId ? (
                            <Link to={`/events/${ex.expoId}`} className="underline underline-offset-2 hover:opacity-80">
                              {ex.topic}
                            </Link>
                          ) : (
                            ex.topic
                          )}
                        </td>
                        <td className="py-3 pr-3 text-zinc-300">{ex.type}</td>
                        <td className="py-3 pr-3 text-zinc-300">{ex.fee === 'Paid' ? `Paid · $${ex.feeAmount}` : 'Free'}</td>
                        <td className="py-3 pr-3 text-zinc-300">{ex.boothId}</td>
                        <td className="py-3 pr-3 text-zinc-300">{formatDate(ex.date)}</td>
                        <td className="py-3 pr-3 text-zinc-300">{ex.timeSlot}</td>
                        <td className="py-3"><StatusBadge status={ex.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <RegisterExhibitionModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
        </div>
      )}

      {/* TAB: MESSAGES */}
      {activeTab === 'messages' && (
        <div className={`rounded-2xl border p-6 flex flex-col justify-between min-h-[420px] ${theme.cardClass}`}>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
              <h2 className="text-lg font-bold text-white">Organizer & Neighboring Exhibitor Chat</h2>
              <select
                value={activeChannel}
                onChange={(e) => setActiveChannel(e.target.value)}
                className={`px-3 py-1.5 rounded-xl text-xs border ${theme.inputClass}`}
              >
                <option>Organizer Desk</option>
                <option>Neighbor: Aurelia MedSystems (A4)</option>
                <option>Neighbor: Kinetix Cloud Security (A6)</option>
              </select>
            </div>
            <div ref={chatScrollRef} className="py-4 space-y-3 max-h-64 overflow-y-auto">
              {threadMessages.length === 0 && (
                <p className="text-xs text-zinc-500 text-center py-6">No messages yet. Say hello to start the conversation.</p>
              )}
              {threadMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-2xl text-xs max-w-[80%] ${
                      m.fromMe ? `${theme.sidebarActiveClass} ml-auto` : 'bg-black/30 border border-white/10 text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-[10px] opacity-75 mb-1">
                      <span>{m.sender}</span>
                      <span>{m.time}</span>
                    </div>
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                    {m.fromMe && activeChannel === 'Organizer Desk' && (
                      <div className={`text-[10px] mt-1 text-right ${m.seen ? 'text-cyan-300 font-semibold' : 'opacity-60'}`}>
                        {m.seen ? '✓✓ Seen' : '✓ Delivered'}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
          <form onSubmit={handleSendMessage} className="pt-3 border-t border-white/10 flex gap-2">
            <input
              type="text"
              value={msgText}
              maxLength={500}
              onChange={(e) => setMsgText(e.target.value)}
              placeholder={`Message ${activeChannel}...`}
              className={`flex-1 px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
            />
            <button type="submit" className={`px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${theme.primaryBtnClass}`}>
              <Send className="w-3.5 h-3.5" /> Send
            </button>
          </form>
        </div>
      )}

      {/* TAB: SETTINGS */}
      {activeTab === 'settings' && (
        <div className={`rounded-2xl border p-6 space-y-3 ${theme.cardClass}`}>
          <h2 className="text-lg font-bold text-white">Exhibitor Portal Preferences</h2>
          <p className={`text-sm ${theme.textMutedClass}`}>
            Booth alerts, lead retrieval export preferences, and API integration status are ready for your MERN backend.
          </p>
        </div>
      )}
    </DashboardLayout>
  );
}