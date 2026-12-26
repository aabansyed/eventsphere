import { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { ANALYTICS_DATA } from '../../data/mockData';
import PerformanceAreaChart from '../dashboard/PerformanceAreaChart';
import StatusBadge from '../common/StatusBadge';

/** Pehle alag "Insights" (Analytics + Reports) tha. Ab Dashboard page ke neeche hi hai. */
export default function DashboardInsights() {
  const { theme } = useTheme();
  const { supportTickets, resolveTicket, downloadReport, overview } = useAppState();
  const [months, setMonths] = useState(1);
  const [busy, setBusy] = useState('');
  const [reportError, setReportError] = useState('');

  const getReport = async (format) => {
    setBusy(format);
    setReportError('');
    const res = await downloadReport(months, format);
    setBusy('');
    if (!res.ok) setReportError(res.error);
  };

  return (
    <section className="space-y-6 pt-2" aria-labelledby="insights-heading">
      <div>
        <div className="portal-label">Insights</div>
        <h2 id="insights-heading" className="text-xl font-bold text-white">Analytics & reports</h2>
      </div>

      {overview && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
          {[
            ['Attendees', overview.attendees],
            ['Exhibitors', overview.exhibitors],
            ['Registrations', overview.registrations],
            ['Live exhibitions', overview.liveExhibitions],
            ['Pending requests', overview.pendingExhibitions + overview.pendingExhibitorRequests],
            ['Revenue', overview.revenue],
          ].map(([label, value]) => (
            <div key={label} className={`rounded-2xl border p-4 ${theme.cardClass}`}>
              <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">{label}</div>
              <div className="mt-1 text-2xl font-bold text-white">{value}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <PerformanceAreaChart title="Attendee Engagement Trend" />
        </div>
        <div className={`lg:col-span-5 rounded-2xl border p-6 space-y-4 ${theme.cardClass}`}>
          <h3 className="text-lg font-bold text-white">Booth Traffic by Zone</h3>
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

      <div className={`rounded-2xl border p-6 space-y-4 ${theme.cardClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-white">Expo Performance & Support Reports</h3>
          <div className="flex flex-wrap items-center gap-2">
            <select value={months} onChange={(e) => setMonths(Number(e.target.value))} aria-label="Report period" className={`rounded-xl border px-3 py-2 text-xs ${theme.inputClass}`}>
              <option value={1}>Last 1 month</option>
              <option value={6}>Last 6 months</option>
            </select>
            <button type="button" disabled={!!busy} onClick={() => getReport('pdf')} className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-60 ${theme.primaryBtnClass}`}>
              {busy === 'pdf' ? 'Preparing…' : 'Download PDF'}
            </button>
            <button type="button" disabled={!!busy} onClick={() => getReport('csv')} className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-zinc-200 hover:text-white cursor-pointer disabled:opacity-60">
              {busy === 'csv' ? 'Preparing…' : 'Download CSV'}
            </button>
          </div>
        </div>
        {reportError && <p role="alert" className="text-xs text-rose-300">{reportError}</p>}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {supportTickets.map((t) => (
            <div key={t.id} className="p-4 rounded-xl bg-black/25 border border-white/10 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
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
    </section>
  );
}
