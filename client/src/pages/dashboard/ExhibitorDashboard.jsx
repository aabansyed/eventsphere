import {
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
import { useEffect, useState } from 'react';
import StatusBadge from '../../components/common/StatusBadge';
import DashboardLayout from '../../components/layout/DashboardLayout';
import ExhibitorHome from '../../components/portal/ExhibitorHome';
import { MAX_SEATS } from '../../config/seats';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { EXHIBITION_CATEGORIES } from '../../data/mockData';

// Main sidebar links
const EXHIBITOR_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
  { id: 'applications', label: 'Expo Applications', icon: ClipboardCheck, group: 'Expo' },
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
    expos,
    applications,
    submitExpoApplication,
    exhibitorProfile,
    setExhibitorProfile,
    updateProfile,
    messages,
    sendExhibitorMessage,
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

  const [appForm, setAppForm] = useState({
    expoId: expos[0]?.id || 'expo-1',
    preferredBooth: 'A-102',
    boothSize: '6x3m Corner',
    seats: '',
    notes: '',
  });
  const [seatsError, setSeatsError] = useState('');
  const [activeChannel, setActiveChannel] = useState('Organizer Desk');
  const [msgText, setMsgText] = useState('');

  const firstName = (user?.name || 'Maya Chen').split(' ')[0];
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
    // City aur country locked hain, sirf baqi fields save hoti hain
    setExhibitorProfile((prev) => ({
      ...prev,
      companyName: company.companyName,
      tagline: company.tagline,
      category: company.category,
      website: company.website,
      description: company.description,
    }));
    setCompanySaved(true);
    setTimeout(() => setCompanySaved(false), 2500);
  };

  const handleApplyExpo = (e) => {
    e.preventDefault();
    const targetExpo = expos.find((ex) => ex.id === appForm.expoId) || expos[0];
    const result = submitExpoApplication({
      seats: Number(appForm.seats),
      companyName: exhibitorProfile.companyName,
      contactName: user?.name || 'Booth Lead',
      email: user?.email || '',
      category: exhibitorProfile.category,
      expoId: targetExpo.id,
      expoName: targetExpo.title,
      preferredBooth: appForm.preferredBooth,
      boothSize: appForm.boothSize,
      notes: appForm.notes || 'Submitted from Exhibitor Portal.',
    });
    setSeatsError(result.ok ? '' : result.error);
    if (result.ok) setAppForm((prev) => ({ ...prev, seats: '', notes: '' }));
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    sendExhibitorMessage(activeChannel, msgText);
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
      navItems={EXHIBITOR_NAV}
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

      {/* TAB: EXPO APPLICATIONS */}
      {activeTab === 'applications' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleApplyExpo} className={`lg:col-span-5 rounded-2xl border p-6 space-y-4 ${theme.cardClass}`}>
            <h2 className="text-lg font-bold text-white">Apply for an Exhibition</h2>
            <select
              value={appForm.expoId}
              onChange={(e) => setAppForm({ ...appForm, expoId: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
            >
              {expos.map((ex) => (
                <option key={ex.id} value={ex.id}>{ex.title}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={appForm.preferredBooth}
                onChange={(e) => setAppForm({ ...appForm, preferredBooth: e.target.value })}
                placeholder="Preferred Booth"
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              />
              <select
                value={appForm.boothSize}
                onChange={(e) => setAppForm({ ...appForm, boothSize: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              >
                <option>3x3m Standard</option>
                <option>6x3m Corner</option>
                <option>6x6m Island</option>
              </select>
            </div>
            <div>
              <input
                type="number"
                required
                min={1}
                max={MAX_SEATS}
                step={1}
                value={appForm.seats}
                onChange={(e) => {
                  setAppForm({ ...appForm, seats: e.target.value });
                  setSeatsError('');
                }}
                placeholder={`Seats (max ${MAX_SEATS})`}
                aria-label="Seats"
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              />
              <p className={`mt-1 text-xs ${Number(appForm.seats) > MAX_SEATS || seatsError ? 'text-rose-300' : 'text-zinc-500'}`}>
                {seatsError || `One room can hold at most ${MAX_SEATS} seats.`}
              </p>
            </div>
            <textarea
              rows={3}
              value={appForm.notes}
              onChange={(e) => setAppForm({ ...appForm, notes: e.target.value })}
              placeholder="Rigging or electrical drop requirements..."
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
            />
            <button type="submit" className={`w-full py-2.5 rounded-full text-sm font-semibold cursor-pointer ${theme.primaryBtnClass}`}>
              Submit Application
            </button>
          </form>

          <div className={`lg:col-span-7 rounded-2xl border p-6 ${theme.cardClass}`}>
            <h2 className="text-lg font-bold text-white mb-4">Application Status</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-zinc-400 border-b border-white/10">
                  <tr>
                    <th className="pb-2.5">Exhibition</th>
                    <th className="pb-2.5">Booth</th>
                    <th className="pb-2.5">Seats</th>
                    <th className="pb-2.5">Submitted</th>
                    <th className="pb-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td className="py-3 pr-3 font-medium text-white">{app.expoName}</td>
                      <td className="py-3 pr-3 text-zinc-300">{app.preferredBooth}</td>
                      <td className="py-3 pr-3 text-zinc-300">{app.seats ?? '—'}</td>
                      <td className="py-3 pr-3 text-zinc-400">{app.submittedAt}</td>
                      <td className="py-3"><StatusBadge status={app.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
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
                <option>Neighbor: Aurelia MedSystems (A-104)</option>
                <option>Neighbor: Kinetix Cloud Security (A-106)</option>
              </select>
            </div>
            <div className="py-4 space-y-3 max-h-64 overflow-y-auto">
              {messages
                .filter((m) => m.channel === activeChannel)
                .map((m) => (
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
                    <p>{m.text}</p>
                  </div>
                ))}
            </div>
          </div>
          <form onSubmit={handleSendMessage} className="pt-3 border-t border-white/10 flex gap-2">
            <input
              type="text"
              value={msgText}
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