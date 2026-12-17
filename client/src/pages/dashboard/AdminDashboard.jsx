import {
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShieldCheck,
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
import StatusBadge from '../../components/common/StatusBadge';
import PerformanceAreaChart from '../../components/dashboard/PerformanceAreaChart';
import DashboardLayout from '../../components/layout/DashboardLayout';
import AdminHome from '../../components/portal/AdminHome';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { ANALYTICS_DATA } from '../../data/mockData';

const ADMIN_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
  { id: 'events', label: 'Events', icon: Calendar, group: 'Manage' },
  { id: 'exhibitors', label: 'Exhibitors', icon: Building2 },
  { id: 'exhibitor-requests', label: 'Exhibitor Requests', icon: UserCheck },
  { id: 'attendees', label: 'Attendees', icon: Users },
  { id: 'leads', label: 'Contact Leads', icon: Inbox },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'applications', label: 'Exhibition Request', icon: ClipboardCheck },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'System' },
];

export default function AdminDashboard() {
  const { theme } = useTheme();
  const { user, applications, tickets, resolveTicket, addNotification, contactLeads, adminUnreadChats } = useAppState();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [liveFeedEnabled, setLiveFeedEnabled] = useState(true);
  const [exportToast, setExportToast] = useState(false);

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

  const handleExportReport = () => {
    addNotification('Report Exported', 'EventSphere Q4 Expo & Booth Telemetry summary generated.');
    setExportToast(true);
    setTimeout(() => setExportToast(false), 2600);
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
      liveFeedEnabled={liveFeedEnabled}
      onToggleLiveFeed={() => setLiveFeedEnabled((p) => !p)}
    >
      {/* ===================================================================== */}
      {/* TAB 1: OVERVIEW DASHBOARD                                             */}
      {/* ===================================================================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <AdminHome name={firstName} onNavigate={setActiveTab} />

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
          {exportToast && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Analytics & Booth Utilization Report exported (mock summary logged).</span>
            </div>
          )}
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
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: EVENTS — finalized exhibitions schedule (no create/edit/delete) */}
      {/* ===================================================================== */}
      {activeTab === 'events' && <AdminEventsPanel searchQuery={searchQuery} />}

      {/* ===================================================================== */}
      {/* TAB 3: EXHIBITORS — registered exhibitors table                       */}
      {/* ===================================================================== */}
      {activeTab === 'exhibitors' && <ExhibitorsTable />}

      {/* ===================================================================== */}
      {/* TAB 3b: EXHIBITOR REQUESTS — Become an Exhibitor form submissions     */}
      {/* ===================================================================== */}
      {activeTab === 'exhibitor-requests' && <ExhibitorRequestsPanel />}

      {/* ===================================================================== */}
      {/* TAB 4: ATTENDEES & USER MANAGEMENT                                    */}
      {/* ===================================================================== */}
      {activeTab === 'attendees' && <AttendeesPanel />}

      {/* ===================================================================== */}
      {/* TAB 4b: CONTACT LEADS                                                 */}
      {/* ===================================================================== */}
      {activeTab === 'leads' && <ContactLeadsPanel />}

      {/* TAB 4c: MESSAGES (chat with exhibitors) */}
      {activeTab === 'messages' && <AdminMessagesPanel />}

      {/* ===================================================================== */}
      {/* TAB 5: EXHIBITION REQUEST (Register Exhibition requests)              */}
      {/* ===================================================================== */}
      {activeTab === 'applications' && <ExhibitionRequestPanel searchQuery={searchQuery} />}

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