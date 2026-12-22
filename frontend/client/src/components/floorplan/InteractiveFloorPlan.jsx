import { Building2, CheckCircle2, Layers, Maximize2, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import StatusBadge from '../common/StatusBadge';

/**
 * Interactive Exhibition Floor Plan
 * Supports Attendee (inspect booth & exhibitor), Exhibitor (reserve Available booths),
 * and Admin (allocate/update booth statuses).
 */
export default function InteractiveFloorPlan({ mode = 'public', onSelectExhibitor }) {
  const { theme, themeId } = useTheme();
  const { booths, reserveBooth, updateBoothStatus, exhibitors } = useAppState();

  const [activeHall, setActiveHall] = useState('Hall A');
  const [selectedBoothId, setSelectedBoothId] = useState('A-102');
  const [feedbackBanner, setFeedbackBanner] = useState('');

  const isLuxe = themeId === 'midnightLuxe';

  const hallBooths = useMemo(
    () => booths.filter((b) => b.hall === activeHall),
    [booths, activeHall]
  );

  const selectedBooth = useMemo(
    () => booths.find((b) => b.id === selectedBoothId) || hallBooths[0],
    [booths, selectedBoothId, hallBooths]
  );

  const counts = useMemo(() => {
    return hallBooths.reduce(
      (acc, b) => {
        acc[b.status] = (acc[b.status] || 0) + 1;
        return acc;
      },
      { Available: 0, Reserved: 0, Booked: 0 }
    );
  }, [hallBooths]);

  const getBoothStyle = (booth, isSelected) => {
    const selectedRing = isSelected
      ? isLuxe
        ? 'ring-2 ring-[#D4AF37] scale-[1.02]'
        : 'ring-2 ring-[#42D6C5] scale-[1.02]'
      : '';

    if (booth.status === 'Available') {
      return `bg-emerald-500/12 border-emerald-500/45 hover:bg-emerald-500/20 text-emerald-100 ${selectedRing}`;
    }
    if (booth.status === 'Reserved') {
      return `bg-amber-500/12 border-amber-500/45 hover:bg-amber-500/20 text-amber-100 ${selectedRing}`;
    }
    return `bg-sky-500/12 border-sky-500/40 hover:bg-sky-500/20 text-sky-100 ${selectedRing}`;
  };

  const handleExhibitorReserve = () => {
    if (!selectedBooth || selectedBooth.status !== 'Available') return;
    reserveBooth(selectedBooth.id);
    setFeedbackBanner(`Reservation hold placed on Booth ${selectedBooth.id}.`);
  };

  const handleAdminStatus = (newStatus) => {
    if (!selectedBooth) return;
    updateBoothStatus(selectedBooth.id, newStatus);
    setFeedbackBanner(`Booth ${selectedBooth.id} updated to ${newStatus}.`);
  };

  const linkedExhibitor = selectedBooth?.exhibitorId
    ? exhibitors.find((e) => e.id === selectedBooth.exhibitorId)
    : null;

  return (
    <div className={`rounded-2xl border p-5 sm:p-7 ${theme.cardClass}`}>
      {/* Header & Hall Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Layers className={`w-4 h-4 ${theme.accentTextClass}`} />
            <span className={`text-xs font-semibold uppercase tracking-[0.14em] ${theme.accentTextClass}`}>
              Interactive Venue Blueprint
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            Exhibition Floor Plan & Booth Allocation
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['Hall A', 'Hall B'].map((hall) => {
            const active = activeHall === hall;
            return (
              <button
                key={hall}
                type="button"
                onClick={() => {
                  setActiveHall(hall);
                  const first = booths.find((b) => b.hall === hall);
                  if (first) setSelectedBoothId(first.id);
                  setFeedbackBanner('');
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                  active ? theme.primaryBtnClass : theme.outlineBtnClass
                }`}
              >
                {hall === 'Hall A' ? 'Hall A — Main Pavilion' : 'Hall B — Innovation & Tech'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clear Color-Coded Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-4">
        <div className="flex flex-wrap items-center gap-5 text-xs">
          <span className="inline-flex items-center gap-2 text-zinc-200">
            <span className="w-3 h-3 rounded bg-emerald-400/80 border border-emerald-300" />
            Available ({counts.Available})
          </span>
          <span className="inline-flex items-center gap-2 text-zinc-200">
            <span className="w-3 h-3 rounded bg-amber-400/80 border border-amber-300" />
            Reserved ({counts.Reserved})
          </span>
          <span className="inline-flex items-center gap-2 text-zinc-200">
            <span className="w-3 h-3 rounded bg-sky-400/80 border border-sky-300" />
            Booked ({counts.Booked})
          </span>
        </div>

        <span className={`text-xs ${theme.textMutedClass}`}>
          Click any booth tile to inspect dimensions, power specs & availability
        </span>
      </div>

      {/* Blueprint Grid + Inspector Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-2">
        {/* Interactive Pavilion Map */}
        <div
          className={`lg:col-span-8 rounded-2xl p-4 sm:p-5 border ${
            isLuxe ? 'bg-[#121212] border-white/10' : 'bg-[#0B1220] border-[#477BFF]/20'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-zinc-500 mb-3 px-1">
            <span>Main Entrance Concourse</span>
            <span>Keynote Stage Access →</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {hallBooths.map((booth) => {
              const isSelected = selectedBooth?.id === booth.id;
              return (
                <button
                  key={booth.id}
                  type="button"
                  onClick={() => {
                    setSelectedBoothId(booth.id);
                    setFeedbackBanner('');
                  }}
                  className={`rounded-xl border p-3.5 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[104px] ${getBoothStyle(
                    booth,
                    isSelected
                  )}`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-sm tracking-tight text-white">{booth.id}</span>
                    <span className="text-[10px] opacity-80">{booth.size.split(' ')[0]}</span>
                  </div>

                  <div className="mt-2">
                    <div className="text-[11px] font-medium truncate text-white/90">
                      {booth.exhibitorName || 'Open Pavilion Space'}
                    </div>
                    <div className="text-[10px] opacity-75 mt-0.5">{booth.zone}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Freight & Rigging Bay</span>
            <span>Networking Lounge & Media Desk</span>
          </div>
        </div>

        {/* Selected Booth Details Inspector */}
        {selectedBooth && (
          <div
            className={`lg:col-span-4 rounded-2xl p-5 border flex flex-col justify-between ${
              isLuxe ? 'bg-[#1A1A1A] border-[#D4AF37]/25' : 'bg-[#18263B]/90 border-[#42D6C5]/25'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <span className={`text-xs ${theme.textMutedClass}`}>Selected Booth</span>
                  <h4 className="text-2xl font-bold text-white">{selectedBooth.id}</h4>
                </div>
                <StatusBadge status={selectedBooth.status} />
              </div>

              <div className="space-y-3 text-sm border-t border-white/10 pt-4">
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1.5 ${theme.textMutedClass}`}>
                    <Building2 className="w-4 h-4" /> Zone
                  </span>
                  <span className="text-white font-medium">{selectedBooth.zone}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1.5 ${theme.textMutedClass}`}>
                    <Maximize2 className="w-4 h-4" /> Dimensions
                  </span>
                  <span className="text-white font-medium">{selectedBooth.size}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1.5 ${theme.textMutedClass}`}>
                    <Zap className="w-4 h-4" /> Power Supply
                  </span>
                  <span className="text-white font-medium">{selectedBooth.power}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={theme.textMutedClass}>Package Rate</span>
                  <span className={`font-semibold ${theme.accentTextClass}`}>
                    {selectedBooth.price}
                  </span>
                </div>
              </div>

              <div className="mt-4 p-3.5 rounded-xl bg-black/25 border border-white/10">
                <div className="text-[11px] uppercase tracking-wider text-zinc-400 mb-1">
                  Occupant / Assignment
                </div>
                <div className="text-sm font-semibold text-white">
                  {selectedBooth.exhibitorName || 'Available for Immediate Reservation'}
                </div>
              </div>

              {feedbackBanner && (
                <div className="mt-3 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{feedbackBanner}</span>
                </div>
              )}
            </div>

            {/* Role-Specific Actions */}
            <div className="mt-5 pt-4 border-t border-white/10 space-y-2">
              {mode === 'exhibitor' && (
                <button
                  type="button"
                  disabled={selectedBooth.status !== 'Available'}
                  onClick={handleExhibitorReserve}
                  className={`w-full py-2.5 rounded-xl text-sm transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${theme.primaryBtnClass}`}
                >
                  {selectedBooth.status === 'Available'
                    ? `Reserve Booth ${selectedBooth.id}`
                    : `Booth ${selectedBooth.status}`}
                </button>
              )}

              {mode === 'admin' && (
                <div className="grid grid-cols-3 gap-2">
                  {['Available', 'Reserved', 'Booked'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleAdminStatus(st)}
                      className={`py-2 rounded-lg text-xs font-medium border transition cursor-pointer ${
                        selectedBooth.status === st
                          ? theme.primaryBtnClass
                          : 'border-white/15 text-zinc-300 hover:bg-white/5'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              )}

              {mode === 'public' && linkedExhibitor && onSelectExhibitor && (
                <button
                  type="button"
                  onClick={() => onSelectExhibitor(linkedExhibitor)}
                  className={`w-full py-2.5 rounded-xl text-sm transition cursor-pointer ${theme.secondaryBtnClass}`}
                >
                  View Exhibitor Profile
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
