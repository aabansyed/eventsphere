import { useAppState } from '../../context/AppStateContext';
import ApprovalStubs from './ApprovalStubs';
import DayArc from './DayArc';
import HallRadar from './HallRadar';
import LedgerStrip from './LedgerStrip';
import Masthead from './Masthead';

const money = (s) => Number(String(s).replace(/[^0-9.]/g, '')) || 0;

export default function AdminHome({ name, onNavigate }) {
  const { booths, applications, exhibitors, expos, reviewApplication } = useAppState();

  const booked = booths.filter((b) => b.status === 'Booked');
  const reserved = booths.filter((b) => b.status === 'Reserved');
  const pending = applications.filter((a) => a.status === 'Pending');
  const pendingExhibitions = pending.filter((a) => a.kind === 'exhibition');
  const liveExhibitions = expos.filter((e) => e.applicationId).length; // Approve hokar publish hui exhibitions
  const occupancy = booths.length ? Math.round((booked.length / booths.length) * 100) : 0;
  const revenue = booked.reduce((sum, b) => sum + money(b.price), 0);

  const tape = [
    `${pending.length} request${pending.length === 1 ? '' : 's'} awaiting your review (${pendingExhibitions.length} exhibition${pendingExhibitions.length === 1 ? '' : 's'})`,
    `${liveExhibitions} exhibition${liveExhibitions === 1 ? '' : 's'} live on the Events page`,
    `${booked.length} of ${booths.length} booths booked · ${occupancy}% occupancy`,
    `${reserved.length} booth${reserved.length === 1 ? '' : 's'} on hold`,
    `${expos.length} live events`,
  ];

  return (
    <div className="portal-stack portal-rise">
      <Masthead name={name} role="Organizer desk" marquee={tape} />

      <LedgerStrip
        items={[
          { label: 'Floor occupancy', value: occupancy, suffix: '%', bar: occupancy, sub: `${booked.length} of ${booths.length} booths booked` },
          { label: 'Awaiting review', value: pending.length, bar: applications.length ? (pending.length / applications.length) * 100 : 0, sub: `${pendingExhibitions.length} exhibition requests · ${pending.length - pendingExhibitions.length} exhibitor signups` },
          { label: 'Exhibitors', value: exhibitors.length, sub: `${expos.length} live events · ${liveExhibitions} from exhibitors` },
          { label: 'Booked revenue', value: revenue / 1000, prefix: '$', suffix: 'K', decimals: 1, sub: 'from booked booth fees' },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8">
          <HallRadar booths={booths} pendingBoothIds={pending.map((a) => a.preferredBooth)} />
        </div>
        <div className="xl:col-span-4 portal-col">
          <DayArc />
        </div>
      </div>

      <ApprovalStubs apps={applications} onReview={reviewApplication} onOpen={() => onNavigate('applications')} />
    </div>
  );
}