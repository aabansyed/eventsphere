import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import LedgerStrip from './LedgerStrip';
import LiveTicker from './LiveTicker';
import Masthead from './Masthead';
import StandBuilder from './StandBuilder';

const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();

export default function ExhibitorHome({ name, onNavigate }) {
  const { user, exhibitorProfile, messages, booths, applications } = useAppState();
  const boothId = exhibitorProfile.assignedBoothId || 'TBA';
  const hasBooth = Boolean(exhibitorProfile.assignedBoothId);
  const zone = hasBooth ? booths.find((b) => b.id === boothId)?.zone || 'North Wing' : 'Awaiting assignment';

  const myApps = applications.filter((a) => same(a.email, user?.email));
  const approvedApps = myApps.filter((a) => a.status === 'Approved').length;
  const docs = exhibitorProfile.documents || [];
  const profileDone = Boolean(exhibitorProfile.tagline && exhibitorProfile.description && exhibitorProfile.website);

  // Order matches the layers the stand is built from: floor, walls, signage, pedestals, counter, lighting.
  const steps = [
    { label: 'Booth confirmed on the floor plan', layer: 'Floor and carpet', done: hasBooth, tab: 'applications' },
    { label: 'Company profile completed', layer: 'Back walls and branding', done: profileDone, tab: 'profile' },
    { label: 'Registration document verified', layer: 'Signage with booth ID', done: docs.length > 0 && docs.every((d) => d.status === 'Verified'), tab: 'profile' },
    { label: 'Expo application approved', layer: 'Product pedestals', done: approvedApps > 0, tab: 'applications' },
    { label: 'Reply to the organizer desk', layer: 'Reception counter', done: messages.some((m) => m.fromMe), tab: 'messages' },
    { label: 'Confirm freight and rigging slot', layer: 'Lighting and power', done: false, tab: 'messages' },
  ];
  const done = steps.filter((s) => s.done).length;
  const ready = Math.round((done / steps.length) * 100);

  const pool = useMemo(
    () => [
      { tone: 'ok', title: 'Lead scanned', meta: `Visitor badge · ${zone}` },
      { tone: 'info', title: 'Profile viewed', meta: 'Public exhibitor directory' },
      { tone: 'ok', title: 'Brochure downloaded', meta: 'Company profile PDF' },
      { tone: 'warn', title: 'Meeting requested', meta: 'Via organizer desk' },
    ],
    [zone]
  );

  const last = [...messages].reverse().find((m) => !m.fromMe);

  const tape = [
    hasBooth ? `Booth ${boothId} · ${zone}` : 'Booth will be assigned after approval',
    `${myApps.length} expo application${myApps.length === 1 ? '' : 's'} submitted`,
    `${done} of ${steps.length} build steps complete`,
    'Setup opens Oct 17 · doors open Oct 18',
  ];

  return (
    <div className="portal-stack portal-rise">
      <Masthead name={name} role="Exhibitor desk" marquee={tape} />

      <LedgerStrip
        items={[
          { label: 'Your booth', value: boothId, sub: hasBooth ? `${zone} · confirmed` : zone },
          { label: 'Lead scans', value: 1420, bar: 71, sub: '+24% on last month' },
          { label: 'Applications', value: myApps.length, sub: `${approvedApps} approved` },
          { label: 'Booth ready', value: ready, suffix: '%', bar: ready, sub: `${done} of ${steps.length} steps done` },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8">
          <StandBuilder boothId={boothId} items={steps} onNavigate={onNavigate} />
        </div>
        <div className="xl:col-span-4 portal-col">
          <LiveTicker pool={pool} title="At your booth" eyebrow="Visitor activity" every={4200} />
          <section className="portal-card inbox-card">
            <div className="portal-label">From the organizer</div>
            {last ? (
              <>
                <p className="inbox-quote font-display">“{last.text}”</p>
                <div className="inbox-by">{last.sender} · {last.time}</div>
              </>
            ) : (
              <p className="inbox-by">No messages yet.</p>
            )}
            <button type="button" className="stubs-link" onClick={() => onNavigate('messages')}>
              Open messages <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}