import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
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
import { TextFilters } from '../../components/page/Tabs';
import { PAGE_IMAGES } from '../../config/homeImages';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { clean, rateLimit, validateText, waitText } from '../../utils/validation';
import { EXHIBITION_CATEGORIES } from '../../data/mockData';
import { exhibitorsApi } from '../../services/api';

export default function ExhibitorsPage() {
  const { theme } = useTheme();
  const { exhibitors, expos, addNotification } = useAppState();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || 'All');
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
    if (!selectedExhibitor) return;
    const invalid = validateText(inquiryMessage, { label: 'Message', min: 5, max: 1000 });
    const limit = invalid ? { ok: true } : rateLimit('inquiry', 5, 10 * 60 * 1000);
    if (invalid || !limit.ok) {
      window.alert(invalid || `Too many messages. Please try again in ${waitText(limit.retryInSec)}.`);
      return;
    }
    await exhibitorsApi.sendMessage(selectedExhibitor.id, { message: clean(inquiryMessage) });
    addNotification(
      'Exhibitor Message Sent',
      `Your inquiry was delivered to ${selectedExhibitor.name} (Booth ${selectedExhibitor.boothId}).`
    );
    setInquirySent(true);
    setInquiryMessage('');
  };

  const countries = new Set(exhibitors.map((e) => e.country)).size;

  return (
    <PublicLayout>
      <PageHero
        index="03"
        crumb="Exhibitors"
        eyebrow="Directory & Profiles"
        title="Meet the brands"
        accent="on the floor."
        description="Search verified pavilion partners by industry, product or booth number, then message them directly."
        image={PAGE_IMAGES.exhibitors}
        meta={[
          { value: String(exhibitors.length), label: 'Verified exhibitors' },
          { value: String(countries), label: 'Countries represented' },
          { value: String(EXHIBITION_CATEGORIES.length), label: 'Industry sectors' },
        ]}
      >
        <div className="relative w-full max-w-md">
          <Search className="absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, booth (A-101) or product"
            style={{ boxShadow: 'none' }}
            className="w-full border-0 border-b border-white/30 bg-transparent py-3 pl-7 pr-2 text-sm text-white outline-none transition placeholder:text-zinc-400 focus:border-[#F0C86E]"
          />
        </div>
      </PageHero>

      <div className="mx-auto max-w-[1380px] px-6 py-14 lg:px-12">
        {/* Filters */}
        <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-6 md:flex-row md:items-center">
          <TextFilters
            label="Filter by sector"
            options={['All', ...EXHIBITION_CATEGORIES.map((c) => c.name)]}
            value={categoryFilter}
            onChange={setCategoryFilter}
          />
          <select
            value={expoFilter}
            onChange={(e) => setExpoFilter(e.target.value)}
            aria-label="Filter by Expo"
            style={{ boxShadow: 'none' }}
            className="cursor-pointer border-0 border-b border-white/25 bg-transparent py-2 pr-6 text-xs uppercase tracking-[0.16em] text-zinc-300 outline-none focus:border-[#F0C86E]"
          >
            <option value="All" className="bg-[#171717]">All exhibitions</option>
            {expos.map((expo) => (
              <option key={expo.id} value={expo.id} className="bg-[#171717]">
                {expo.title}
              </option>
            ))}
          </select>
        </div>

        {/* Cards */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filteredExhibitors.map((exh, idx) => (
            <Reveal key={exh.id} delay={(idx % 3) * 0.1} className="h-full">
              <TiltCard className="h-full" max={3}>
                <article
                  data-cursor="view"
                  className={`group flex h-full flex-col overflow-hidden rounded-xl border ${theme.cardClass}`}
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={exh.image || '/images/hero-auditorium.jpg'}
                      alt={exh.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <span className="absolute left-4 top-4 bg-black/65 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur">
                      Booth {exh.boothId}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-7">
                    <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>
                      {exh.category} · {exh.hall}
                    </p>
                    <h2 className="mt-3 text-3xl leading-[1.1] text-white">{exh.name}</h2>
                    <p className="mt-2 text-sm text-zinc-300">{exh.tagline}</p>
                    <p className={`mt-4 line-clamp-3 text-sm leading-relaxed ${theme.textMutedClass}`}>
                      {exh.description}
                    </p>

                    <div className="mt-6 border-t border-white/10 pt-4">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Featured</p>
                      <p className="mt-1.5 text-sm text-zinc-200">{exh.products.map((p) => p.name).join(' · ')}</p>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                      <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                        <MapPin className="h-3.5 w-3.5" /> {exh.country}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedExhibitor(exh);
                          setInquirySent(false);
                        }}
                        className="group/btn inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-white"
                      >
                        <span className="underline-offset-4 group-hover/btn:underline">View profile</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                      </button>
                    </div>
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        {filteredExhibitors.length === 0 && (
          <div className="py-24 text-center">
            <Building2 className="mx-auto mb-3 h-8 w-8 text-zinc-600" />
            <h3 className="font-display text-3xl text-white">No exhibitors match your filters</h3>
            <p className={`mt-2 text-sm ${theme.textMutedClass}`}>Try clearing the search or choosing All sectors.</p>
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
                    maxLength={1000}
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