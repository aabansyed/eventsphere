import {
  BarChart3,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileBarChart2,
  Inbox,
  Layers,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import AdminEventsPanel from '../../components/admin/AdminEventsPanel';
import AttendeesPanel from '../../components/admin/AttendeesPanel';
import ContactLeadsPanel from '../../components/admin/ContactLeadsPanel';
import ExhibitorRequestsPanel from '../../components/admin/ExhibitorRequestsPanel';
import ExhibitorsTable from '../../components/admin/ExhibitorsTable';
import StatusBadge from '../../components/common/StatusBadge';
import PerformanceAreaChart from '../../components/dashboard/PerformanceAreaChart';
import InteractiveFloorPlan from '../../components/floorplan/InteractiveFloorPlan';
import DashboardLayout from '../../components/layout/DashboardLayout';
import AdminHome from '../../components/portal/AdminHome';
import { formatDate } from '../../config/exhibitions';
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
  { id: 'applications', label: 'Applications', icon: ClipboardCheck },
  { id: 'booths', label: 'Booth Allocation', icon: Layers },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, group: 'Insights' },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'System' },
];

export default function AdminDashboard() {
  const { theme } = useTheme();
  const { user, expos, applications, reviewApplication, tickets, resolveTicket, addNotification, contactLeads } = useAppState();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [liveFeedEnabled, setLiveFeedEnabled] = useState(true);
  const [appFilter, setAppFilter] = useState('All');
  const [exportToast, setExportToast] = useState(false);

  const firstName = (user?.name || 'Ravi Shankar').split(' ')[0];

  // Applications page = Exhibitor portal se aayi "Register Exhibition" requests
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
  };
  const navItems = ADMIN_NAV.map((i) => (badges[i.id] > 0 ? { ...i, badge: badges[i.id] } : i));

  const handleExportReport = () => {
    addNotification('Report Exported', 'EventSphere Q4 Expo & Booth Telemetry summary generated.');
    setExportToast(true);
    setTimeout(() => setExportToast(false), 2600);
  };

  const filteredApps = exhibitionApps.filter((a) => {
    const matchStatus = appFilter === 'All' || a.status === appFilter;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      a.companyName.toLowerCase().includes(q) ||
      String(a.expoName || '').toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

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
      {/* TAB 1: OVERVIEW DASHBOARD                                             */}
      {/* ===================================================================== */}
      {activeTab === 'dashboard' && <AdminHome name={firstName} onNavigate={setActiveTab} />}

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

      {/* ===================================================================== */}
      {/* TAB 5: EXHIBITION APPLICATIONS REVIEW (Register Exhibition requests)  */}
      {/* ===================================================================== */}
      {activeTab === 'applications' && (
        <div className={`rounded-2xl border p-6 space-y-5 ${theme.cardClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-white">Exhibitions Queue</h2>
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
                  <th className="pb-3">Booth / Slot</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredApps.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-xs text-zinc-500">
                      No exhibition requests match.
                    </td>
                  </tr>
                )}
                {filteredApps.map((app) => (
                  <tr key={app.id}>
                    <td className="py-3.5 pr-3">
                      <div className="font-semibold text-white">{app.companyName}</div>
                      <div className="text-zinc-400">{app.contactName} • {app.category}</div>
                    </td>
                    <td className="py-3.5 pr-3 text-zinc-300">
                      <div>{app.expoName}</div>
                      <div className="text-zinc-500">
                        {app.type} · {app.fee === 'Paid' ? `Paid $${app.feeAmount}` : 'Free'}
                      </div>
                    </td>
                    <td className="py-3.5 pr-3 text-white">
                      <div>{app.boothId} ({app.boothSize})</div>
                      <div className="text-zinc-400">{formatDate(app.date)} · {app.timeSlot}</div>
                    </td>
                    <td className="py-3.5 pr-3"><StatusBadge status={app.status} /></td>
                    <td className="py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        disabled={app.status !== 'Pending'}
                        onClick={() => reviewApplication(app.id, 'Approved', app.preferredBooth)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        disabled={app.status !== 'Pending'}
                        onClick={() => reviewApplication(app.id, 'Rejected')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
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