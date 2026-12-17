import { chatKey, chatTime } from '../../utils/chat';
import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatDate } from '../../config/exhibitions';
import { useAppState } from '../../context/AppStateContext';
import LedgerStrip from './LedgerStrip';
import LiveTicker from './LiveTicker';
import Masthead from './Masthead';
import StandBuilder from './StandBuilder';

const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();

export default function ExhibitorHome({ name, onNavigate }) {
  const { user, exhibitorProfile, messages, conversations, booths, applications } = useAppState();
  const myApps = applications.filter((a) => same(a.email, user?.email));
  const myExhibitions = myApps.filter((a) => a.kind === 'exhibition');
  const approvedExhibitions = myExhibitions.filter((a) => a.status === 'Approved');
  const pendingExhibitions = myExhibitions.filter((a) => a.status === 'Pending').length;
  // Booth: pehle approved exhibition ka booth, warna jo profile mein assign hai
  const boothId = approvedExhibitions[0]?.boothId || exhibitorProfile.assignedBoothId || 'TBA';
  const hasBooth = boothId !== 'TBA';
  const zone = hasBooth ? booths.find((b) => b.id === boothId)?.zone || 'North Wing' : 'Awaiting assignment';
  const approvedApps = approvedExhibitions.length;
  const docs = exhibitorProfile.documents || [];
  const profileDone = Boolean(exhibitorProfile.tagline && exhibitorProfile.description && exhibitorProfile.website);

  // Order matches the layers the stand is built from: floor, walls, signage, pedestals, counter, lighting.
  const steps = [
    { label: 'Booth confirmed on the floor plan', layer: 'Floor and carpet', done: hasBooth, tab: 'exhibitions' },
    { label: 'Company profile completed', layer: 'Back walls and branding', done: profileDone, tab: 'profile' },
    { label: 'Registration document verified', layer: 'Signage with booth ID', done: docs.length > 0 && docs.every((d) => d.status === 'Verified'), tab: 'profile' },
    { label: 'Exhibition approved and published', layer: 'Product pedestals', done: approvedApps > 0, tab: 'exhibitions' },
    { label: 'Reply to the organizer desk', layer: 'Reception counter', done: (conversations[chatKey(user?.email)] || []).some((m) => m.from === 'exhibitor') || messages.some((m) => m.fromMe), tab: 'messages' },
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

  const fromOrganizer = [...(conversations[chatKey(user?.email)] || [])].reverse().find((m) => m.from === 'admin');
  const last = fromOrganizer
    ? { text: fromOrganizer.text, sender: fromOrganizer.sender, time: chatTime(fromOrganizer.at) }
    : [...messages].reverse().find((m) => !m.fromMe);

  const tape = [
    hasBooth ? `Booth ${boothId} · ${zone}` : 'Register an exhibition to reserve a booth',
    `${myExhibitions.length} exhibition${myExhibitions.length === 1 ? '' : 's'} registered`,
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
          { label: 'Exhibitions', value: myExhibitions.length, sub: `${approvedApps} live · ${pendingExhibitions} pending` },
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
            <div className="portal-label">My exhibitions</div>
            {myExhibitions.length === 0 ? (
              <p className="inbox-by">None yet. Register one from the Exhibitions page.</p>
            ) : (
              <div className="space-y-2.5 mt-2">
                {myExhibitions.slice(0, 3).map((ex) => (
                  <div key={ex.id} className="flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">{ex.topic}</div>
                      <div className="text-zinc-400">Booth {ex.boothId} · {formatDate(ex.date)} · {ex.timeSlot}</div>
                    </div>
                    <StatusBadge status={ex.status} />
                  </div>
                ))}
              </div>
            )}
            <button type="button" className="stubs-link" onClick={() => onNavigate('exhibitions')}>
              Open exhibitions <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </section>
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