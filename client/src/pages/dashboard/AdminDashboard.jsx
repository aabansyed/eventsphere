import {
  Activity,
  ArrowRight,
  BarChart3,
  Building2,
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Edit3,
  FileBarChart2,
  Layers,
  LayoutDashboard,
  MapPin,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import StatusBadge from '../../components/common/StatusBadge';
import KpiSparklineCard from '../../components/dashboard/KpiSparklineCard';
import PerformanceAreaChart from '../../components/dashboard/PerformanceAreaChart';
import InteractiveFloorPlan from '../../components/floorplan/InteractiveFloorPlan';
import DashboardLayout from '../../components/layout/DashboardLayout';
import AdminHome from '../../components/portal/AdminHome';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { ANALYTICS_DATA, EXHIBITION_CATEGORIES } from '../../data/mockData';

const ADMIN_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
  { id: 'events', label: 'Events', icon: Calendar, group: 'Manage' },
  { id: 'exhibitors', label: 'Exhibitors', icon: Building2 },
  { id: 'attendees', label: 'Attendees', icon: Users },
  { id: 'applications', label: 'Applications', icon: ClipboardCheck },
  { id: 'booths', label: 'Booth Allocation', icon: Layers },
  { id: 'schedule', label: 'Schedule', icon: CalendarClock, group: 'Operations' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, group: 'Insights' },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'System' },
];

export default function AdminDashboard() {
  const { theme, themeId } = useTheme();
  const {
    user,
    expos,
    createExpo,
    updateExpo,
    deleteExpo,
    exhibitors,
    applications,
    reviewApplication,
    sessions,
    createSession,
    users,
    updateUserRole,
    tickets,
    resolveTicket,
    notifications,
    addNotification,
  } = useAppState();

  const isLuxe = themeId === 'midnightLuxe';
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [liveFeedEnabled, setLiveFeedEnabled] = useState(true);
  const [appFilter, setAppFilter] = useState('All');
  const [exportToast, setExportToast] = useState(false);

  const [editingExpoId, setEditingExpoId] = useState(null);
  const [expoForm, setExpoForm] = useState({
    title: '',
    subtitle: '',
    category: EXHIBITION_CATEGORIES[0].name,
    date: 'Mar 14–16, 2027',
    venue: 'Dubai World Trade Centre',
    city: 'Dubai, UAE',
    status: 'Upcoming',
    ticketPrice: '$149 Trade Pass',
    boothsTotal: 140,
    image: '/images/expo-summit-hall.jpg',
    description: '',
  });

  const [sessionForm, setSessionForm] = useState({
    expoId: expos[0]?.id || 'expo-1',
    title: '',
    topic: 'Exhibition Technology',
    speaker: '',
    day: 'Day 1 • Mar 14',
    timeSlot: '01:30 – 02:45 PM',
    location: 'Hall A Forum Stage',
    type: 'Keynote',
    capacity: 220,
  });

  const firstName = (user?.name || 'Ravi Shankar').split(' ')[0];
  const pendingCount = applications.filter((a) => a.status === 'Pending').length;
  const navItems = ADMIN_NAV.map((i) =>
    i.id === 'applications' && pendingCount > 0 ? { ...i, badge: pendingCount } : i
  );
  const spotlightExpo = expos[0];

  const handleExpoSubmit = (e) => {
    e.preventDefault();
    if (!expoForm.title.trim()) return;
    if (editingExpoId) {
      updateExpo(editingExpoId, expoForm);
      setEditingExpoId(null);
    } else {
      createExpo(expoForm);
    }
    setExpoForm({
      title: '',
      subtitle: '',
      category: EXHIBITION_CATEGORIES[0].name,
      date: 'Mar 14–16, 2027',
      venue: 'Dubai World Trade Centre',
      city: 'Dubai, UAE',
      status: 'Upcoming',
      ticketPrice: '$149 Trade Pass',
      boothsTotal: 140,
      image: '/images/expo-summit-hall.jpg',
      description: '',
    });
  };

  const handleEditExpo = (expo) => {
    setEditingExpoId(expo.id);
    setExpoForm({
      title: expo.title,
      subtitle: expo.subtitle,
      category: expo.category,
      date: expo.date,
      venue: expo.venue,
      city: expo.city,
      status: expo.status,
      ticketPrice: expo.ticketPrice,
      boothsTotal: expo.boothsTotal,
      image: expo.image || '/images/expo-summit-hall.jpg',
      description: expo.description,
    });
    setActiveTab('events');
  };

  const handleSessionSubmit = (e) => {
    e.preventDefault();
    if (!sessionForm.title.trim() || !sessionForm.speaker.trim()) return;
    createSession(sessionForm);
    setSessionForm((prev) => ({ ...prev, title: '', speaker: '' }));
  };

  const handleExportReport = () => {
    addNotification('Report Exported', 'EventSphere Q4 Expo & Booth Telemetry summary generated.');
    setExportToast(true);
    setTimeout(() => setExportToast(false), 2600);
  };

  const filteredApps = applications.filter((a) => {
    const matchStatus = appFilter === 'All' || a.status === appFilter;
    const matchSearch =
      !searchQuery ||
      a.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.expoName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const filteredExpos = expos.filter(
    (ex) =>
      !searchQuery ||
      ex.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout
      roleTitle="Admin / Organizer"
      defaultDisplayName="Ravi Shankar"
      defaultRoleSubtitle="Event Organiser"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      liveFeedEnabled={liveFeedEnabled}
      onToggleLiveFeed={() => setLiveFeedEnabled((p) => !p)}
    >
      {exportToast && (
        <div className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Analytics & Booth Utilization Report exported (mock summary logged).</span>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 1: OVERVIEW DASHBOARD (Matches Screenshot Layout 1:1)             */}
      {/* ===================================================================== */}
      {activeTab === 'dashboard' && <AdminHome name={firstName} onNavigate={setActiveTab} />}

      {/* ===================================================================== */}
      {/* TAB 2: EVENTS CRUD (All cards have real photography)                  */}
      {/* ===================================================================== */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleExpoSubmit} className={`lg:col-span-5 rounded-2xl border p-6 space-y-3.5 ${theme.cardClass}`}>
            <h2 className="text-lg font-bold text-white">
              {editingExpoId ? 'Edit Exhibition' : 'Create New Exhibition'}
            </h2>
            <input
              type="text"
              required
              value={expoForm.title}
              onChange={(e) => setExpoForm({ ...expoForm, title: e.target.value })}
              placeholder="Expo Title"
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
            />
            <input
              type="text"
              required
              value={expoForm.subtitle}
              onChange={(e) => setExpoForm({ ...expoForm, subtitle: e.target.value })}
              placeholder="Subtitle"
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={expoForm.date}
                onChange={(e) => setExpoForm({ ...expoForm, date: e.target.value })}
                placeholder="Dates"
                className={`w-full px-3.5 py-2 rounded-xl text-xs border ${theme.inputClass}`}
              />
              <input
                type="text"
                value={expoForm.city}
                onChange={(e) => setExpoForm({ ...expoForm, city: e.target.value })}
                placeholder="City, Country"
                className={`w-full px-3.5 py-2 rounded-xl text-xs border ${theme.inputClass}`}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={expoForm.category}
                onChange={(e) => setExpoForm({ ...expoForm, category: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl text-xs border ${theme.inputClass}`}
              >
                {EXHIBITION_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              <select
                value={expoForm.image}
                onChange={(e) => setExpoForm({ ...expoForm, image: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl text-xs border ${theme.inputClass}`}
              >
                <option value="/images/expo-summit-hall.jpg">Auditorium Hall Photo</option>
                <option value="/images/expo-convention-ext.jpg">Convention Exterior Photo</option>
                <option value="/images/expo-keynote-arena.jpg">Keynote Arena Photo</option>
                <option value="/images/expo-global-skyline.jpg">Global Skyline Photo</option>
              </select>
            </div>
            <textarea
              rows={3}
              value={expoForm.description}
              onChange={(e) => setExpoForm({ ...expoForm, description: e.target.value })}
              placeholder="Exhibition overview..."
              className={`w-full px-3.5 py-2 rounded-xl text-xs border ${theme.inputClass}`}
            />
            <div className="flex gap-2">
              <button type="submit" className={`flex-1 py-2.5 rounded-full text-xs font-semibold cursor-pointer ${theme.primaryBtnClass}`}>
                {editingExpoId ? 'Save Changes' : 'Publish Expo'}
              </button>
              {editingExpoId && (
                <button type="button" onClick={() => setEditingExpoId(null)} className={`px-4 py-2.5 rounded-full text-xs cursor-pointer ${theme.outlineBtnClass}`}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {filteredExpos.map((ex) => (
              <div key={ex.id} className={`rounded-2xl border p-4 flex flex-col sm:flex-row gap-4 items-center ${theme.cardClass}`}>
                <img
                  src={ex.image || '/images/expo-summit-hall.jpg'}
                  alt={ex.title}
                  className="w-full sm:w-36 h-24 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-white text-sm truncate">{ex.title}</span>
                    <StatusBadge status={ex.status} />
                  </div>
                  <div className="text-xs text-zinc-400">
                    {ex.date} • {ex.venue} • {ex.city}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEditExpo(ex)}
                    className="p-2 rounded-lg border border-white/15 hover:bg-white/10 text-zinc-300 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteExpo(ex.id)}
                    className="p-2 rounded-lg border border-rose-500/30 hover:bg-rose-500/15 text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: EXHIBITORS DIRECTORY                                           */}
      {/* ===================================================================== */}
      {activeTab === 'exhibitors' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {exhibitors.map((exh) => (
            <div key={exh.id} className={`rounded-2xl border overflow-hidden ${theme.cardClass}`}>
              <img
                src={exh.image || '/images/hero-auditorium.jpg'}
                alt={exh.name}
                className="w-full h-36 object-cover"
              />
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className={theme.accentTextClass}>{exh.category}</span>
                  <StatusBadge status="Approved" />
                </div>
                <h3 className="text-lg font-bold text-white">{exh.name}</h3>
                <p className={`text-xs ${theme.textMutedClass}`}>{exh.tagline}</p>
                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-zinc-300">
                  <span>Booth {exh.boothId}</span>
                  <span>{exh.country}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: ATTENDEES & USER MANAGEMENT                                    */}
      {/* ===================================================================== */}
      {activeTab === 'attendees' && (
        <div className={`rounded-2xl border p-6 space-y-4 ${theme.cardClass}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Registered Attendees & Platform Users</h2>
            <span className="text-xs text-zinc-400">{users.length} Sample Accounts</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-zinc-400 border-b border-white/10">
                <tr>
                  <th className="pb-2.5">Name & Email</th>
                  <th className="pb-2.5">Assigned Role</th>
                  <th className="pb-2.5">Joined</th>
                  <th className="pb-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-white">{u.name}</div>
                      <div className="text-zinc-400">{u.email}</div>
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        value={u.role}
                        onChange={(e) => updateUserRole(u.id, e.target.value)}
                        className={`px-2.5 py-1 rounded-lg text-xs border ${theme.inputClass}`}
                      >
                        <option>Attendee</option>
                        <option>Exhibitor</option>
                        <option>Admin / Organizer</option>
                      </select>
                    </td>
                    <td className="py-3 pr-3 text-zinc-400">{u.joined}</td>
                    <td className="py-3"><StatusBadge status={u.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: EXHIBITOR APPLICATIONS REVIEW                                  */}
      {/* ===================================================================== */}
      {activeTab === 'applications' && (
        <div className={`rounded-2xl border p-6 space-y-5 ${theme.cardClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-white">Exhibitor Applications Queue</h2>
            <div className="flex gap-2">
              {['All', 'Pending', 'Approved', 'Rejected'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setAppFilter(st)}
                  className={`px-3.5 py-1.5 rounded-full text-xs border cursor-pointer ${
                    appFilter === st ? theme.sidebarActiveClass : 'border-white/10 text-zinc-400'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-zinc-400 border-b border-white/10">
                <tr>
                  <th className="pb-3">Company</th>
                  <th className="pb-3">Exhibition</th>
                  <th className="pb-3">Booth</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredApps.map((app) => (
                  <tr key={app.id}>
                    <td className="py-3.5 pr-3">
                      <div className="font-semibold text-white">{app.companyName}</div>
                      <div className="text-zinc-400">{app.contactName} • {app.category}</div>
                    </td>
                    <td className="py-3.5 pr-3 text-zinc-300">{app.expoName}</td>
                    <td className="py-3.5 pr-3 text-white">{app.preferredBooth} ({app.boothSize})</td>
                    <td className="py-3.5 pr-3"><StatusBadge status={app.status} /></td>
                    <td className="py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => reviewApplication(app.id, 'Approved', app.preferredBooth)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewApplication(app.id, 'Rejected')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-200 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 6: BOOTH ALLOCATION FLOOR PLAN                                    */}
      {/* ===================================================================== */}
      {activeTab === 'booths' && <InteractiveFloorPlan mode="admin" />}

      {/* ===================================================================== */}
      {/* TAB 7: SCHEDULE MANAGEMENT                                            */}
      {/* ===================================================================== */}
      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSessionSubmit} className={`lg:col-span-5 rounded-2xl border p-6 space-y-3.5 ${theme.cardClass}`}>
            <h2 className="text-lg font-bold text-white">Create & Assign Session</h2>
            <select
              value={sessionForm.expoId}
              onChange={(e) => setSessionForm({ ...sessionForm, expoId: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs border ${theme.inputClass}`}
            >
              {expos.map((ex) => (
                <option key={ex.id} value={ex.id}>{ex.title}</option>
              ))}
            </select>
            <input
              type="text"
              required
              value={sessionForm.title}
              onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
              placeholder="Session Title"
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
            />
            <input
              type="text"
              required
              value={sessionForm.speaker}
              onChange={(e) => setSessionForm({ ...sessionForm, speaker: e.target.value })}
              placeholder="Speaker Name & Title"
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={sessionForm.timeSlot}
                onChange={(e) => setSessionForm({ ...sessionForm, timeSlot: e.target.value })}
                placeholder="Time Slot"
                className={`w-full px-3 py-2 rounded-xl text-xs border ${theme.inputClass}`}
              />
              <input
                type="text"
                value={sessionForm.location}
                onChange={(e) => setSessionForm({ ...sessionForm, location: e.target.value })}
                placeholder="Hall / Stage"
                className={`w-full px-3 py-2 rounded-xl text-xs border ${theme.inputClass}`}
              />
            </div>
            <button type="submit" className={`w-full py-2.5 rounded-full text-xs font-semibold cursor-pointer ${theme.primaryBtnClass}`}>
              Publish Session
            </button>
          </form>

          <div className={`lg:col-span-7 rounded-2xl border p-6 space-y-3 ${theme.cardClass}`}>
            <h2 className="text-lg font-bold text-white">Published Sessions ({sessions.length})</h2>
            {sessions.map((s) => (
              <div key={s.id} className="p-4 rounded-xl bg-black/25 border border-white/10 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className={theme.accentTextClass}>{s.type} • {s.topic}</span>
                  <span className="text-zinc-400">{s.day} • {s.timeSlot}</span>
                </div>
                <div className="font-bold text-white text-sm">{s.title}</div>
                <div className="text-xs text-zinc-300 flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5" /> {s.speaker} • {s.location}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 8: ANALYTICS                                                      */}
      {/* ===================================================================== */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <PerformanceAreaChart title="Attendee Engagement Trend" />
          </div>
          <div className={`lg:col-span-5 rounded-2xl border p-6 space-y-4 ${theme.cardClass}`}>
            <h2 className="text-lg font-bold text-white">Booth Traffic by Zone</h2>
            {ANALYTICS_DATA.boothTrafficByZone.map((z) => (
              <div key={z.zone} className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-white font-medium">{z.zone}</span>
                  <span className={theme.accentTextClass}>{z.visitors.toLocaleString()}</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${z.pct}%`, backgroundColor: theme.chartPrimaryHex }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 9: REPORTS                                                        */}
      {/* ===================================================================== */}
      {activeTab === 'reports' && (
        <div className={`rounded-2xl border p-6 space-y-4 ${theme.cardClass}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Expo Performance & Support Reports</h2>
            <button type="button" onClick={handleExportReport} className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${theme.primaryBtnClass}`}>
              Export CSV Summary
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {tickets.map((t) => (
              <div key={t.id} className="p-4 rounded-xl bg-black/25 border border-white/10 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{t.subject}</span>
                  <StatusBadge status={t.status} />
                </div>
                <div className="text-zinc-400">{t.from} • {t.date}</div>
                {t.status !== 'Resolved' && (
                  <button type="button" onClick={() => resolveTicket(t.id)} className={`font-semibold cursor-pointer ${theme.accentTextClass}`}>
                    Mark Resolved
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 10: SETTINGS                                                      */}
      {/* ===================================================================== */}
      {activeTab === 'settings' && (
        <div className={`rounded-2xl border p-6 space-y-4 ${theme.cardClass}`}>
          <div className="flex items-center gap-2">
            <ShieldCheck className={`w-5 h-5 ${theme.accentTextClass}`} />
            <h2 className="text-lg font-bold text-white">Organizer Workspace Settings</h2>
          </div>
          <p className={`text-sm ${theme.textMutedClass}`}>
            Configure live telemetry polling, exhibition approval rules, and API endpoint readiness.
          </p>
          <div className="p-4 rounded-xl bg-black/25 border border-white/10 flex items-center justify-between text-sm">
            <div>
              <div className="font-semibold text-white">Real-Time Operations Feed</div>
              <div className="text-xs text-zinc-400">Stream attendee & booth alerts inside the dashboard</div>
            </div>
            <button
              type="button"
              onClick={() => setLiveFeedEnabled((p) => !p)}
              className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${theme.primaryBtnClass}`}
            >
              {liveFeedEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}