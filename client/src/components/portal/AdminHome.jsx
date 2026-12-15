import { useMemo } from 'react';
import { useAppState } from '../../context/AppStateContext';
import ApprovalStubs from './ApprovalStubs';
import DayArc from './DayArc';
import HallRadar from './HallRadar';
import LedgerStrip from './LedgerStrip';
import LiveTicker from './LiveTicker';
import Masthead from './Masthead';

const money = (s) => Number(String(s).replace(/[^0-9.]/g, '')) || 0;

export default function AdminHome({ name, onNavigate }) {
  const { booths, applications, exhibitors, expos, reviewApplication } = useAppState();

  const booked = booths.filter((b) => b.status === 'Booked');
  const reserved = booths.filter((b) => b.status === 'Reserved');
  const pending = applications.filter((a) => a.status === 'Pending');
  const occupancy = booths.length ? Math.round((booked.length / booths.length) * 100) : 0;
  const revenue = booked.reduce((sum, b) => sum + money(b.price), 0);

  const pool = useMemo(() => {
    const out = [];
    pending.forEach((a) => out.push({ tone: 'warn', title: 'Application received', meta: a.companyName }));
    booked.forEach((b) => out.push({ tone: 'ok', title: `Booth ${b.id} confirmed`, meta: b.exhibitorName }));
    out.push({ tone: 'info', title: 'Attendee registered', meta: 'VIP Trade Pass' });
    out.push({ tone: 'info', title: 'Schedule updated', meta: 'Keynote arena' });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applications.length, booths.length]);

  const tape = [
    `${pending.length} application${pending.length === 1 ? '' : 's'} awaiting your review`,
    `${booked.length} of ${booths.length} booths booked · ${occupancy}% occupancy`,
    `${reserved.length} booth${reserved.length === 1 ? '' : 's'} on hold`,
    `${expos.length} active expos`,
  ];

  return (
    <div className="portal-stack portal-rise">
      <Masthead name={name} role="Organizer desk" marquee={tape} />

      <LedgerStrip
        items={[
          { label: 'Floor occupancy', value: occupancy, suffix: '%', bar: occupancy, sub: `${booked.length} of ${booths.length} booths booked` },
          { label: 'Awaiting review', value: pending.length, bar: applications.length ? (pending.length / applications.length) * 100 : 0, sub: `of ${applications.length} applications` },
          { label: 'Exhibitors', value: exhibitors.length, sub: `across ${expos.length} active expos` },
          { label: 'Booked revenue', value: revenue / 1000, prefix: '$', suffix: 'K', decimals: 1, sub: 'from booked booth fees' },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8">
          <HallRadar booths={booths} pendingBoothIds={pending.map((a) => a.preferredBooth)} onOpen={() => onNavigate('booths')} />
        </div>
        <div className="xl:col-span-4 portal-col">
          <DayArc />
          <LiveTicker pool={pool} title="Across the show" eyebrow="Live feed" />
        </div>
      </div>

      <ApprovalStubs apps={applications} onReview={reviewApplication} onOpen={() => onNavigate('applications')} />
    </div>
  );
}