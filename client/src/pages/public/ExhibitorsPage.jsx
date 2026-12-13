import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  CheckCircle2,
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Search,
  Send,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PublicLayout from '../../components/layout/PublicLayout';
import Reveal from '../../components/motion/Reveal';
import TiltCard from '../../components/motion/TiltCard';
import PageHero from '../../components/page/PageHero';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { EXHIBITION_CATEGORIES } from '../../data/mockData';
import { exhibitorsApi } from '../../services/api';

export default function ExhibitorsPage() {
  const { theme } = useTheme();
  const { exhibitors, expos, addNotification } = useAppState();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(
    searchParams.get('category') || 'All'
  );
  const [expoFilter, setExpoFilter] = useState('All');
  const [selectedExhibitor, setSelectedExhibitor] = useState(null);
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquirySent, setInquirySent] = useState(false);

  useEffect(() => {
    const highlightId = searchParams.get('highlight');
    if (highlightId) {
      const found = exhibitors.find((e) => e.id === highlightId);
      if (found) setSelectedExhibitor(found);
    }
  }, [searchParams, exhibitors]);

  const filteredExhibitors = useMemo(() => {
    return exhibitors.filter((exh) => {
      const q = search.toLowerCase();
      const matchQuery =
        exh.name.toLowerCase().includes(q) ||
        exh.tagline.toLowerCase().includes(q) ||
        exh.boothId.toLowerCase().includes(q) ||
        exh.products.some((p) => p.name.toLowerCase().includes(q));
      const matchCat = categoryFilter === 'All' || exh.category === categoryFilter;
      const matchExpo = expoFilter === 'All' || exh.expoId === expoFilter;
      return matchQuery && matchCat && matchExpo;
    });
  }, [exhibitors, search, categoryFilter, expoFilter]);

  const handleSendInquiry = async (e) => {
    e.preventDefault();
    if (!inquiryMessage.trim() || !selectedExhibitor) return;
    await exhibitorsApi.sendMessage(selectedExhibitor.id, { message: inquiryMessage });
    addNotification(
      'Exhibitor Message Sent',
      `Your inquiry was delivered to ${selectedExhibitor.name} (Booth ${selectedExhibitor.boothId}).`
    );
    setInquirySent(true);
    setInquiryMessage('');
  };

  return (
    <PublicLayout>
      <PageHero
        eyebrow="Exhibitor Directory & Profiles"
        title="Verified Global Exhibitors"
        description="Search pavilion partners by industry, product catalog, or booth identifier and send direct meeting inquiries."
      >
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, booth (A-101), product..."
            className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border ${theme.inputClass}`}
          />
        </div>
      </PageHero>

      <div className="max-w-[1380px] mx-auto px-6 lg:px-12 py-12 space-y-10">
        {/* Category & Expo Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex flex-wrap gap-2">
            {['All', ...EXHIBITION_CATEGORIES.map((c) => c.name)].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  categoryFilter === cat
                    ? theme.sidebarActiveClass
                    : 'border-white/10 text-zinc-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <select
            value={expoFilter}
            onChange={(e) => setExpoFilter(e.target.value)}
            aria-label="Filter by Expo"
            className={`px-3.5 py-2 rounded-xl text-xs border ${theme.inputClass}`}
          >
            <option value="All">All Exhibitions</option>
            {expos.map((expo) => (
              <option key={expo.id} value={expo.id}>
                {expo.title}
              </option>
            ))}
          </select>
        </div>

        {/* Exhibitor Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExhibitors.map((exh, idx) => (
            <Reveal key={exh.id} delay={(idx % 3) * 0.1} className="h-full">
            <TiltCard className="h-full" max={5}>
            <article
              data-cursor="view"
              className={`h-full rounded-2xl border overflow-hidden flex flex-col justify-between transition group ${theme.cardClass}`}
            >
              <div>
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={exh.image || '/images/hero-auditorium.jpg'}
                    alt={exh.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div
                    className={`absolute bottom-3 left-5 w-11 h-11 rounded-xl border flex items-center justify-center font-bold text-sm backdrop-blur-md ${theme.iconBoxClass}`}
                  >
                    {exh.name
                      .split(' ')
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join('')}
                  </div>
                  <div className="absolute top-3 right-3 text-right">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-md ${theme.badgeClass}`}
                    >
                      Booth {exh.boothId}
                    </span>
                  </div>
                </div>

                <div className="p-6 pt-4">
                  <div className={`text-xs font-medium mb-1 ${theme.accentTextClass}`}>
                    {exh.category} • {exh.hall}
                  </div>
                  <h2 className="text-xl font-bold text-white mb-1">{exh.name}</h2>
                  <p className="text-xs text-zinc-300 mb-3">{exh.tagline}</p>
                  <p className={`text-sm leading-relaxed mb-4 ${theme.textMutedClass}`}>
                    {exh.description}
                  </p>

                  <div className="space-y-1.5 mb-5">
                    <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                      Featured Products & Solutions
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {exh.products.map((p) => (
                        <span
                          key={p.name}
                          className="px-2.5 py-1 rounded-lg text-[11px] bg-white/[0.04] border border-white/10 text-zinc-200"
                        >
                          {p.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                <span className="text-xs text-zinc-400 inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {exh.country}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedExhibitor(exh);
                    setInquirySent(false);
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${theme.primaryBtnClass}`}
                >
                  View Profile & Contact
                </button>
              </div>
            </article>
            </TiltCard>
            </Reveal>
          ))}
        </div>

        {filteredExhibitors.length === 0 && (
          <div className={`rounded-2xl border p-12 text-center ${theme.cardClass}`}>
            <Building2 className="w-10 h-10 mx-auto text-zinc-500 mb-3" />
            <h3 className="text-lg font-semibold text-white">No exhibitors match your filters</h3>
            <p className={`text-sm mt-1 ${theme.textMutedClass}`}>
              Try clearing the search query or selecting All Categories.
            </p>
          </div>
        )}
      </div>

      {/* Exhibitor Profile & Direct Communication Modal */}
      <AnimatePresence>
      {selectedExhibitor && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            data-lenis-prevent
            className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border p-6 sm:p-8 shadow-2xl ${theme.cardClass}`}
          >
            <button
              type="button"
              onClick={() => setSelectedExhibitor(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-wrap items-start justify-between gap-4 pr-8 mb-6">
              <div>
                <span className={`text-xs font-semibold ${theme.accentTextClass}`}>
                  {selectedExhibitor.category} • {selectedExhibitor.country}
                </span>
                <h2 className="text-2xl font-bold text-white mt-1">{selectedExhibitor.name}</h2>
                <p className="text-sm text-zinc-300">{selectedExhibitor.tagline}</p>
              </div>
              <div className={`px-3.5 py-2 rounded-xl border text-xs ${theme.badgeClass}`}>
                <div className="font-bold">Booth {selectedExhibitor.boothId}</div>
                <div className="text-[11px] opacity-80">{selectedExhibitor.hall}</div>
              </div>
            </div>

            <p className={`text-sm leading-relaxed mb-6 ${theme.textMutedClass}`}>
              {selectedExhibitor.description}
            </p>

            {/* Products & Staff */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-black/25 border border-white/10 space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Package className={`w-3.5 h-3.5 ${theme.accentTextClass}`} /> Products & Services
                </div>
                {selectedExhibitor.products.map((p) => (
                  <div key={p.name} className="text-xs">
                    <div className="font-semibold text-white">{p.name}</div>
                    <div className="text-zinc-400">{p.spec}</div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-black/25 border border-white/10 space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Users className={`w-3.5 h-3.5 ${theme.accentTextClass}`} /> Booth Representatives
                </div>
                {selectedExhibitor.staff.map((s) => (
                  <div key={s.name} className="text-xs">
                    <div className="font-semibold text-white">{s.name}</div>
                    <div className="text-zinc-400">{s.role}</div>
                  </div>
                ))}
                <div className="pt-2 border-t border-white/10 flex flex-col gap-1 text-xs text-zinc-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> {selectedExhibitor.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" /> {selectedExhibitor.website}
                  </span>
                </div>
              </div>
            </div>

            {/* Exhibitor Communication UI */}
            <form
              onSubmit={handleSendInquiry}
              className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <MessageSquare className={`w-4 h-4 ${theme.accentTextClass}`} />
                <span>Send Meeting Request or Product Inquiry</span>
              </div>

              {inquirySent ? (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Message delivered to {selectedExhibitor.name}.</span>
                </div>
              ) : (
                <>
                  <textarea
                    rows={3}
                    required
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    placeholder={`Message ${selectedExhibitor.name} at Booth ${selectedExhibitor.boothId}...`}
                    className={`w-full p-3 rounded-xl text-sm border ${theme.inputClass}`}
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold cursor-pointer ${theme.primaryBtnClass}`}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Inquiry</span>
                    </button>
                  </div>
                </>
              )}
            </form>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </PublicLayout>
  );
}