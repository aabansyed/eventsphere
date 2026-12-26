import {
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  User,
  UserCheck,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import AdminEventsPanel from '../../components/admin/AdminEventsPanel';
import AdminMessagesPanel from '../../components/admin/AdminMessagesPanel';
import AttendeesPanel from '../../components/admin/AttendeesPanel';
import ContactLeadsPanel from '../../components/admin/ContactLeadsPanel';
import ExhibitionRequestPanel from '../../components/admin/ExhibitionRequestPanel';
import ExhibitorRequestsPanel from '../../components/admin/ExhibitorRequestsPanel';
import ExhibitorsTable from '../../components/admin/ExhibitorsTable';
import AdminProfilePanel from '../../components/admin/AdminProfilePanel';
import StatusBadge from '../../components/common/StatusBadge';
import PerformanceAreaChart from '../../components/dashboard/PerformanceAreaChart';
import DashboardLayout from '../../components/layout/DashboardLayout';
import AdminHome from '../../components/portal/AdminHome';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { ANALYTICS_DATA } from '../../data/mockData';

const ADMIN_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'leads', label: 'Contact Leads', icon: Inbox },
  { id: 'attendees', label: 'Attendees', icon: Users },
  { id: 'exhibitors', label: 'Exhibitors', icon: Building2 },
  { id: 'exhibitor-requests', label: 'Exhibitor Requests', icon: UserCheck },
  { id: 'events', label: 'Exhibition', icon: Calendar },
  { id: 'applications', label: 'Exhibition Request', icon: ClipboardCheck },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'profile', label: 'Profile', icon: User },
];

export default function AdminDashboard() {
  const { theme } = useTheme();
  const { user, applications, tickets, resolveTicket, contactLeads, adminUnreadChats, overview, downloadReport } = useAppState();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [months, setMonths] = useState(1);
  const [reportBusy, setReportBusy] = useState('');
  const [reportError, setReportError] = useState('');

  const firstName = (user?.name || 'Ravi Shankar').split(' ')[0];

  // Exhibition Request page = Exhibitor portal se aayi "Register Exhibition" requests
  const exhibitionApps = applications.filter((a) => a.kind === 'exhibition');
  // Exhibitor Requests page = "Become an Exhibitor" signup requests
  const signupRequests = applications.filter((a) => a.kind !== 'exhibition');

  const pendingExhibitions = exhibitionApps.filter((a) => a.status === 'Pending').length;
  const pendingRequests = signupRequests.filter((a) => a.status === 'Pending').length;
  const unreadLeads = contactLeads.filter((l) => l.status === 'Unread').length;

  const badges = {
    applications: pendingExhibitions,
    'exhibitor-requests': pendingRequests,
    leads: unreadLeads,
    messages: adminUnreadChats,
  };
  const navItems = ADMIN_NAV.map((i) => (badges[i.id] > 0 ? { ...i, badge: badges[i.id] } : i));

  // Asli report (backend se PDF / CSV, last 1 ya 6 mahine)
  const getReport = async (format) => {
    setReportBusy(format);
    setReportError('');
    const res = await downloadReport(months, format);
    setReportBusy('');
    if (!res.ok) setReportError(res.error);
  };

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
    >
      {/* ===================================================================== */}
      {/* TAB 1: OVERVIEW DASHBOARD                                             */}
      {/* ===================================================================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <AdminHome name={firstName} onNavigate={setActiveTab} />

          {/* Asli numbers (backend: /admin/portal/overview) */}
          {overview && (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
              {[
                ['Attendees', overview.attendees],
                ['Exhibitors', overview.exhibitors],
                ['Registrations', overview.registrations],
                ['Live exhibitions', overview.liveExhibitions],
                ['Pending requests', overview.pendingExhibitions + overview.pendingExhibitorRequests],
                ['Revenue', `$${overview.revenue}`],
              ].map(([label, value]) => (
                <div key={label} className={`rounded-2xl border p-4 ${theme.cardClass}`}>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">{label}</div>
                  <div className="mt-1 text-2xl font-bold text-white">{value}</div>
                </div>
              ))}
            </div>
          )}

          {/* Insights: Analytics */}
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

          {/* Insights: Reports */}
          <div className={`rounded-2xl border p-6 space-y-4 ${theme.cardClass}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Expo Performance & Support Reports</h2>
              <div className="flex flex-wrap items-center gap-2">
                <select value={months} onChange={(e) => setMonths(Number(e.target.value))} aria-label="Report period" className={`rounded-xl border px-3 py-2 text-xs ${theme.inputClass}`}>
                  <option value={1}>Last 1 month</option>
                  <option value={6}>Last 6 months</option>
                </select>
                <button type="button" disabled={!!reportBusy} onClick={() => getReport('pdf')} className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-60 ${theme.primaryBtnClass}`}>
                  {reportBusy === 'pdf' ? 'Preparing…' : 'Download PDF'}
                </button>
                <button type="button" disabled={!!reportBusy} onClick={() => getReport('csv')} className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-zinc-200 hover:text-white cursor-pointer disabled:opacity-60">
                  {reportBusy === 'csv' ? 'Preparing…' : 'Download CSV'}
                </button>
              </div>
            </div>
            {reportError && <p role="alert" className="text-xs text-rose-300">{reportError}</p>}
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
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: EVENTS — finalized exhibitions schedule (no create/edit/delete) */}
      {/* ===================================================================== */}
      {activeTab === 'events' && <AdminEventsPanel searchQuery={searchQuery} />}

      {/* ===================================================================== */}
      {/* TAB 3: EXHIBITORS — registered exhibitors table                       */}
      {/* ===================================================================== */}
      {activeTab === 'exhibitors' && <ExhibitorsTable searchQuery={searchQuery} />}

      {/* ===================================================================== */}
      {/* TAB 3b: EXHIBITOR REQUESTS — Become an Exhibitor form submissions     */}
      {/* ===================================================================== */}
      {activeTab === 'exhibitor-requests' && <ExhibitorRequestsPanel searchQuery={searchQuery} />}

      {/* ===================================================================== */}
      {/* TAB 4: ATTENDEES & USER MANAGEMENT                                    */}
      {/* ===================================================================== */}
      {activeTab === 'attendees' && <AttendeesPanel searchQuery={searchQuery} />}

      {/* ===================================================================== */}
      {/* TAB 4b: CONTACT LEADS                                                 */}
      {/* ===================================================================== */}
      {activeTab === 'leads' && <ContactLeadsPanel searchQuery={searchQuery} />}

      {/* TAB 4c: MESSAGES (chat with exhibitors) */}
      {activeTab === 'messages' && <AdminMessagesPanel searchQuery={searchQuery} />}

      {/* ===================================================================== */}
      {/* TAB 5: EXHIBITION REQUEST (Register Exhibition requests)              */}
      {/* ===================================================================== */}
      {activeTab === 'applications' && <ExhibitionRequestPanel searchQuery={searchQuery} />}

      {/* ===================================================================== */}
      {/* TAB 6: PROFILE (admin personal info, photo, email & password)         */}
      {/* ===================================================================== */}
      {activeTab === 'profile' && <AdminProfilePanel />}
    </DashboardLayout>
  );
}