import {
  CalendarPlus,
  Pencil,
  Users,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  Lock,
  MessageSquare,
  Send,
  User,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/common/StatusBadge';
import DashboardLayout from '../../components/layout/DashboardLayout';
import ExhibitorHome from '../../components/portal/ExhibitorHome';
import AccountSections from '../../components/portal/AccountSections';
import { ProfileSection } from '../../components/portal/ProfileKit';
import EditExhibitionModal from '../../components/portal/EditExhibitionModal';
import ExhibitionAttendeesModal from '../../components/portal/ExhibitionAttendeesModal';
import RegisterExhibitionModal from '../../components/portal/RegisterExhibitionModal';
import { ActionButton } from '../../components/common/UiKit';
import { formatDate } from '../../config/exhibitions';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { chatKey, chatTime } from '../../utils/chat';
import { clean, rateLimit, validateText } from '../../utils/validation';

// Main sidebar links
const EXHIBITOR_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'exhibitions', label: 'Exhibitions', icon: ClipboardCheck },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
];

// Sidebar ke bottom mein pinned links
const EXHIBITOR_BOTTOM_NAV = [
  { id: 'profile', label: 'Profile', icon: User },
];

export default function ExhibitorDashboard() {
  const { theme } = useTheme();
  const {
    user,
    applications,
    exhibitorProfile,
    messages,
    sendExhibitorMessage,
    conversations,
    sendChat,
    markChatRead,
    myUnreadChats,
  } = useAppState();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  const [registerOpen, setRegisterOpen] = useState(false);
  const [attendeesFor, setAttendeesFor] = useState(null);
  const [editFor, setEditFor] = useState(null);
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

  // Top bar ki search: exhibitions table aur chat dono filter hote hain
  const term = searchQuery.trim().toLowerCase();
  const hasTerm = (...fields) => !term || fields.some((f) => String(f || '').toLowerCase().includes(term));
  const shownExhibitions = myExhibitions.filter((a) => hasTerm(a.topic, a.type, a.boothId, a.status, `${a.type} · ${a.status}`));
  const shownMessages = threadMessages.filter((m) => hasTerm(m.text, m.sender));

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!clean(msgText)) return;
    const invalid = validateText(msgText, { label: 'Message', max: 500 });
    if (invalid || !rateLimit('portal-chat', 20, 60 * 1000).ok) {
      window.alert(invalid || 'You are sending messages too quickly. Please wait a minute.');
      return;
    }
    if (activeChannel === 'Organizer Desk') {
      const res = await sendChat({ exhibitorKey: myKey, from: 'exhibitor', sender: exhibitorProfile.companyName, text: clean(msgText) });
      if (!res.ok) {
        window.alert(res.error);
        return;
      }
    } else {
      sendExhibitorMessage(activeChannel, clean(msgText));
    }
    setMsgText('');
  };


  return (
    <DashboardLayout
      roleTitle="Exhibitor Portal"
      variant="exhibitor"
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
          <div className="portal-card rounded-2xl border">
            <AccountSections />

            <ProfileSection title="Company record" hint="Taken from your registration. It cannot be changed; contact the organizer if something is wrong.">
              <p className="portal-label mb-4 flex items-center gap-2">
                <Lock className="h-3.5 w-3.5" /> Read only
              </p>
              <dl className="grid gap-x-8 md:grid-cols-2">
                {[
                  ['Company name', exhibitorProfile.companyName],
                  ['Industry category', exhibitorProfile.category],
                  ['Tagline', exhibitorProfile.tagline],
                  ['Website', exhibitorProfile.website],
                  ['Country', exhibitorProfile.country],
                  ['City', exhibitorProfile.city],
                  ['Description', exhibitorProfile.description, 'md:col-span-2'],
                ].map(([label, value, span = '']) => (
                  <div key={label} className={`border-t border-white/10 py-4 ${span}`}>
                    <dt className="portal-label">{label}</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-white break-words">{value || '—'}</dd>
                  </div>
                ))}
              </dl>
            </ProfileSection>

            <ProfileSection title="Registration document" hint="Uploaded when you signed up as an exhibitor.">
              {documents.length === 0 ? (
                <p className={`text-sm ${theme.textMutedClass}`}>No document on file.</p>
              ) : (
                <ul className="divide-y divide-white/10 border-y border-white/10">
                  {documents.map((doc) => (
                    <li key={doc.id} className="flex items-center justify-between gap-3 py-4 text-sm">
                      <div className="flex min-w-0 items-center gap-3">
                        <FileText className={`h-4 w-4 shrink-0 ${theme.accentTextClass}`} />
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-white">{doc.name}</div>
                          <div className="text-xs text-zinc-400">{doc.type}</div>
                        </div>
                      </div>
                      <StatusBadge status={doc.status} />
                    </li>
                  ))}
                </ul>
              )}
            </ProfileSection>
          </div>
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
                      <th className="pb-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {shownExhibitions.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-6 text-center text-zinc-400">No exhibitions match “{searchQuery.trim()}”.</td>
                      </tr>
                    )}
                    {shownExhibitions.map((ex) => (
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
                        <td className="py-3 pr-3"><StatusBadge status={ex.status} /></td>
                        <td className="py-3">
                          <div className="flex flex-wrap justify-end gap-1.5">
                            <ActionButton icon={Pencil} label="Edit" disabled={ex.status === 'Rejected' || ex.status === 'Completed'} onClick={() => setEditFor(ex)} />
                            <ActionButton icon={Users} label="Attendees" tone="info" disabled={ex.status !== 'Approved' && ex.status !== 'Completed'} onClick={() => setAttendeesFor(ex)} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <RegisterExhibitionModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
          {attendeesFor && <ExhibitionAttendeesModal exhibition={attendeesFor} onClose={() => setAttendeesFor(null)} />}
          {editFor && <EditExhibitionModal exhibition={editFor} onClose={() => setEditFor(null)} />}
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
              {shownMessages.length === 0 && (
                <p className="text-xs text-zinc-500 text-center py-6">
                  {term ? `No messages match “${searchQuery.trim()}”.` : 'No messages yet. Say hello to start the conversation.'}
                </p>
              )}
              {shownMessages.map((m) => (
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

    </DashboardLayout>
  );
}