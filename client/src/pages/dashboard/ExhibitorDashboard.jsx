import {
  Activity,
  ArrowRight,
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileUp,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Package,
  Plus,
  Send,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import StatusBadge from '../../components/common/StatusBadge';
import KpiSparklineCard from '../../components/dashboard/KpiSparklineCard';
import PerformanceAreaChart from '../../components/dashboard/PerformanceAreaChart';
import InteractiveFloorPlan from '../../components/floorplan/InteractiveFloorPlan';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { EXHIBITION_CATEGORIES } from '../../data/mockData';

const EXHIBITOR_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: 'Company Profile', icon: Building2 },
  { id: 'products', label: 'Products & Services', icon: Package },
  { id: 'applications', label: 'Expo Applications', icon: ClipboardCheck },
  { id: 'booths', label: 'Booth Selection', icon: Layers },
  { id: 'documents', label: 'Documents', icon: FileUp },
  { id: 'staff', label: 'Staff & Passes', icon: Users },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'analytics', label: 'Booth Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function ExhibitorDashboard() {
  const { theme, themeId } = useTheme();
  const {
    user,
    expos,
    booths,
    applications,
    submitExpoApplication,
    exhibitorProfile,
    setExhibitorProfile,
    messages,
    sendExhibitorMessage,
  } = useAppState();

  const isLuxe = themeId === 'midnightLuxe';
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  const [newProduct, setNewProduct] = useState({ name: '', spec: '' });
  const [newStaff, setNewStaff] = useState({ name: '', role: '' });
  const [appForm, setAppForm] = useState({
    expoId: expos[0]?.id || 'expo-1',
    preferredBooth: 'A-102',
    boothSize: '6x3m Corner',
    notes: '',
  });
  const [activeChannel, setActiveChannel] = useState('Organizer Desk');
  const [msgText, setMsgText] = useState('');

  const assignedBooth = booths.find((b) => b.id === exhibitorProfile.assignedBoothId);
  const spotlightExpo = expos[0];
  const firstName = (user?.name || 'Maya Chen').split(' ')[0];

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProduct.name.trim()) return;
    setExhibitorProfile((prev) => ({
      ...prev,
      products: [...prev.products, { ...newProduct }],
    }));
    setNewProduct({ name: '', spec: '' });
  };

  const handleRemoveProduct = (idx) => {
    setExhibitorProfile((prev) => ({
      ...prev,
      products: prev.products.filter((_, i) => i !== idx),
    }));
  };

  const handleAddDocument = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExhibitorProfile((prev) => ({
      ...prev,
      documents: [
        ...prev.documents,
        { id: `doc-${Date.now()}`, name: file.name, type: 'Compliance Upload', status: 'Pending' },
      ],
    }));
  };

  const handleApplyExpo = (e) => {
    e.preventDefault();
    const targetExpo = expos.find((ex) => ex.id === appForm.expoId) || expos[0];
    submitExpoApplication({
      companyName: exhibitorProfile.companyName,
      contactName: exhibitorProfile.staff[0]?.name || 'Booth Lead',
      email: 'expo@vanguard-robotics.example.com',
      category: exhibitorProfile.category,
      expoId: targetExpo.id,
      expoName: targetExpo.title,
      preferredBooth: appForm.preferredBooth,
      boothSize: appForm.boothSize,
      notes: appForm.notes || 'Submitted from Exhibitor Portal.',
    });
    setAppForm((prev) => ({ ...prev, notes: '' }));
  };

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!newStaff.name.trim()) return;
    setExhibitorProfile((prev) => ({
      ...prev,
      staff: [...prev.staff, { ...newStaff }],
    }));
    setNewStaff({ name: '', role: '' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    sendExhibitorMessage(activeChannel, msgText);
    setMsgText('');
  };

  return (
    <DashboardLayout
      roleTitle="Exhibitor Portal"
      defaultDisplayName="Maya Chen"
      defaultRoleSubtitle={exhibitorProfile.companyName}
      navItems={EXHIBITOR_NAV}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {/* ===================================================================== */}
      {/* TAB 1: EXHIBITOR OVERVIEW DASHBOARD (Matches Screenshot Layout)       */}
      {/* ===================================================================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Welcome Banner with Blended Photography */}
          <div
            className={`relative rounded-3xl border overflow-hidden px-6 sm:px-8 py-7 sm:py-9 ${
              isLuxe
                ? 'border-[#D4AF37]/20 bg-[#151310]'
                : 'border-[#477BFF]/25 bg-[#091326]'
            }`}
          >
            <img
              src={isLuxe ? '/images/dash-hero-luxe.jpg' : '/images/dash-hero-noir.jpg'}
              alt="Exhibitor Pavilion Backdrop"
              className="absolute right-0 top-0 h-full w-full lg:w-[62%] object-cover object-center opacity-80 pointer-events-none"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: isLuxe
                  ? 'linear-gradient(90deg, #151310 0%, #151310 38%, rgba(21,19,16,0.72) 64%, rgba(21,19,16,0.22) 100%)'
                  : 'linear-gradient(90deg, #091326 0%, #091326 38%, rgba(9,19,38,0.72) 64%, rgba(9,19,38,0.2) 100%)',
              }}
            />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                {!isLuxe && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-[#18263B]/90 border border-[#42D6C5]/35 text-[#42D6C5] mb-3">
                    <Sparkles className="w-3 h-3" /> {exhibitorProfile.companyName}
                  </span>
                )}
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                  Welcome back, {firstName}!
                </h1>
                <p className={`text-sm mt-1.5 ${theme.textMutedClass}`}>
                  Manage Booth {exhibitorProfile.assignedBoothId}, product showcases, documents,
                  and organizer communications.
                </p>
              </div>
              <div className="hidden lg:block text-right">
                <span className="text-xs font-medium tracking-wide text-zinc-300">
                  Booth {exhibitorProfile.assignedBoothId} • {assignedBooth?.zone || 'North Wing'}
                </span>
              </div>
            </div>
          </div>

          {/* 4 KPI Sparkline Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiSparklineCard
              icon={Layers}
              value={exhibitorProfile.assignedBoothId || 'A-101'}
              label="Assigned Booth"
              delta="↑ Confirmed"
              points={[18, 26, 22, 34, 32, 46, 44, 58]}
            />
            <KpiSparklineCard
              icon={Users}
              value="1,420"
              label="Booth Lead Scans"
              delta="↑ +24%"
              points={[15, 22, 28, 26, 40, 48, 56, 68]}
              strokeColor={isLuxe ? '#93C5FD' : '#42D6C5'}
            />
            <KpiSparklineCard
              icon={Package}
              value={exhibitorProfile.products.length}
              label="Products Listed"
              delta="↑ Public Live"
              points={[12, 18, 22, 28, 32, 38, 44, 52]}
            />
            <KpiSparklineCard
              icon={Activity}
              value="99%"
              label="Compliance Ready"
              delta="↑ Docs Verified"
              points={[24, 32, 36, 44, 50, 56, 60, 68]}
            />
          </div>

          {/* Bento Row: Upcoming Expo + Performance Overview + Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className={`lg:col-span-5 rounded-2xl border p-5 flex flex-col justify-between ${theme.cardClass}`}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-white">Upcoming Exhibiting Expo</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('booths')}
                  className={`text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${theme.accentTextClass}`}
                >
                  <span>Floor Map</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {spotlightExpo && (
                <div className="rounded-2xl border border-white/10 bg-black/25 p-3.5 flex flex-col sm:flex-row gap-4 items-stretch">
                  <div className="relative sm:w-44 h-36 sm:h-auto shrink-0 rounded-xl overflow-hidden">
                    <img
                      src={isLuxe ? '/images/expo-summit-hall.jpg' : '/images/expo-convention-ext.jpg'}
                      alt={spotlightExpo.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-xl bg-black/75 backdrop-blur-md border border-white/20 text-center">
                      <div className="text-[9px] uppercase tracking-wider text-zinc-300">OCT</div>
                      <div className="text-sm font-bold text-white leading-none">18</div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between flex-1 min-w-0">
                    <div>
                      <h3 className="text-base font-bold text-white leading-snug">
                        {spotlightExpo.title}
                      </h3>
                      <p className={`text-xs mt-1 ${theme.textMutedClass}`}>
                        Booth {exhibitorProfile.assignedBoothId} • {spotlightExpo.city}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-300 mt-3">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Setup: Oct 17
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3 h-3" /> {exhibitorProfile.staff.length} Staff Passes
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('booths')}
                      className={`mt-4 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${theme.primaryBtnClass}`}
                    >
                      <span>Manage Booth</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-4">
              <PerformanceAreaChart title="Booth Traffic Engagement" />
            </div>

            <div className={`lg:col-span-3 rounded-2xl border p-5 flex flex-col justify-between ${theme.cardClass}`}>
              <h2 className="text-base font-bold text-white mb-3">Quick Actions</h2>
              <div className="space-y-2.5">
                {[
                  { label: 'Select Booth on Map', icon: Layers, action: () => setActiveTab('booths') },
                  { label: 'Add Product Showcase', icon: Package, action: () => setActiveTab('products') },
                  { label: 'Upload Compliance PDF', icon: FileUp, action: () => setActiveTab('documents') },
                  { label: 'Message Organizer', icon: MessageSquare, action: () => setActiveTab('messages') },
                ].map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.label}
                      type="button"
                      onClick={act.action}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] text-xs font-medium text-white transition cursor-pointer"
                    >
                      <Icon className={`w-4 h-4 ${theme.accentTextClass}`} />
                      <span>{act.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COMPANY PROFILE */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className={`rounded-2xl border p-6 sm:p-8 space-y-5 ${theme.cardClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="flex items-center gap-4">
              <img
                src="/images/hero-auditorium.jpg"
                alt={exhibitorProfile.companyName}
                className={`w-16 h-16 rounded-2xl object-cover border ${
                  isLuxe ? 'border-[#D4AF37]/50' : 'border-[#42D6C5]/50'
                }`}
              />
              <div>
                <h2 className="text-xl font-bold text-white">{exhibitorProfile.companyName}</h2>
                <p className="text-xs text-zinc-400">Company Logo, Banner & Public Directory Profile</p>
              </div>
            </div>
            {profileSaved && (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300 bg-emerald-500/15 border border-emerald-500/35 px-3 py-1.5 rounded-full">
                <CheckCircle2 className="w-4 h-4" /> Profile Saved
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Company Name</label>
              <input
                type="text"
                value={exhibitorProfile.companyName}
                onChange={(e) => setExhibitorProfile((p) => ({ ...p, companyName: e.target.value }))}
                className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Tagline</label>
              <input
                type="text"
                value={exhibitorProfile.tagline}
                onChange={(e) => setExhibitorProfile((p) => ({ ...p, tagline: e.target.value }))}
                className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Industry Category</label>
              <select
                value={exhibitorProfile.category}
                onChange={(e) => setExhibitorProfile((p) => ({ ...p, category: e.target.value }))}
                className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              >
                {EXHIBITION_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Website</label>
              <input
                type="url"
                value={exhibitorProfile.website}
                onChange={(e) => setExhibitorProfile((p) => ({ ...p, website: e.target.value }))}
                className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Description</label>
              <textarea
                rows={4}
                value={exhibitorProfile.description}
                onChange={(e) => setExhibitorProfile((p) => ({ ...p, description: e.target.value }))}
                className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className={`px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer ${theme.primaryBtnClass}`}>
              Save Company Profile
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: PRODUCTS & SERVICES */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <form onSubmit={handleAddProduct} className={`rounded-2xl border p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end ${theme.cardClass}`}>
            <div className="md:col-span-4">
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Product / Service Name</label>
              <input
                type="text"
                required
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                placeholder="e.g., OptiPick Vision Controller"
                className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              />
            </div>
            <div className="md:col-span-6">
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Specification</label>
              <input
                type="text"
                required
                value={newProduct.spec}
                onChange={(e) => setNewProduct({ ...newProduct, spec: e.target.value })}
                placeholder="Capabilities & throughput"
                className={`w-full px-4 py-2.5 rounded-xl text-sm border ${theme.inputClass}`}
              />
            </div>
            <div className="md:col-span-2">
              <button type="submit" className={`w-full py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${theme.primaryBtnClass}`}>
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {exhibitorProfile.products.map((prod, idx) => (
              <div key={`${prod.name}-${idx}`} className={`rounded-2xl border overflow-hidden flex flex-col justify-between ${theme.cardClass}`}>
                <img
                  src={idx % 2 === 0 ? '/images/expo-keynote-arena.jpg' : '/images/expo-summit-hall.jpg'}
                  alt={prod.name}
                  className="w-full h-32 object-cover"
                />
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white">{prod.name}</h3>
                    <p className={`text-xs mt-1.5 ${theme.textMutedClass}`}>{prod.spec}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveProduct(idx)}
                    className="mt-4 inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-200 cursor-pointer self-end"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: EXPO APPLICATIONS */}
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
                    <th className="pb-2.5">Submitted</th>
                    <th className="pb-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td className="py-3 pr-3 font-medium text-white">{app.expoName}</td>
                      <td className="py-3 pr-3 text-zinc-300">{app.preferredBooth}</td>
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

      {/* TAB 5: BOOTH SELECTION */}
      {activeTab === 'booths' && <InteractiveFloorPlan mode="exhibitor" />}

      {/* TAB 6: DOCUMENTS */}
      {activeTab === 'documents' && (
        <div className={`rounded-2xl border p-6 space-y-4 ${theme.cardClass}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Document Submission & Verification</h2>
            <label className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${theme.primaryBtnClass}`}>
              <Upload className="w-3.5 h-3.5" />
              <span>Upload PDF</span>
              <input type="file" className="hidden" onChange={handleAddDocument} />
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {exhibitorProfile.documents.map((doc) => (
              <div key={doc.id} className="p-4 rounded-xl bg-black/25 border border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <FileUp className={`w-4 h-4 ${theme.accentTextClass}`} />
                  <div>
                    <div className="font-semibold text-white">{doc.name}</div>
                    <div className="text-zinc-400">{doc.type}</div>
                  </div>
                </div>
                <StatusBadge status={doc.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: STAFF */}
      {activeTab === 'staff' && (
        <div className={`rounded-2xl border p-6 space-y-4 ${theme.cardClass}`}>
          <h2 className="text-lg font-bold text-white">Booth Staff Roster & Badges</h2>
          <form onSubmit={handleAddStaff} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={newStaff.name}
              onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
              placeholder="Staff Full Name"
              className={`px-3.5 py-2 rounded-xl text-xs border ${theme.inputClass}`}
            />
            <input
              type="text"
              required
              value={newStaff.role}
              onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
              placeholder="Role / Title"
              className={`px-3.5 py-2 rounded-xl text-xs border ${theme.inputClass}`}
            />
            <button type="submit" className={`py-2 rounded-xl text-xs font-semibold cursor-pointer ${theme.primaryBtnClass}`}>
              Issue Staff Badge
            </button>
          </form>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {exhibitorProfile.staff.map((s, idx) => (
              <div key={`${s.name}-${idx}`} className="p-3.5 rounded-xl bg-black/25 border border-white/10 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <img src="/images/avatar-ravi.jpg" alt={s.name} className="w-9 h-9 rounded-full object-cover" />
                  <div>
                    <div className="font-semibold text-white">{s.name}</div>
                    <div className="text-zinc-400">{s.role}</div>
                  </div>
                </div>
                <StatusBadge status="Active" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 8: MESSAGES */}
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

      {/* TAB 9: BOOTH ANALYTICS */}
      {activeTab === 'analytics' && <PerformanceAreaChart title="Booth Visitor & Lead Scan Growth" />}

      {/* TAB 10: SETTINGS */}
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
