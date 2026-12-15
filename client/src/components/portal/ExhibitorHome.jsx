import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import LedgerStrip from './LedgerStrip';
import LiveTicker from './LiveTicker';
import Masthead from './Masthead';
import StandBuilder from './StandBuilder';

export default function ExhibitorHome({ name, onNavigate }) {
  const { exhibitorProfile, messages, booths } = useAppState();
  const boothId = exhibitorProfile.assignedBoothId || 'A-101';
  const zone = booths.find((b) => b.id === boothId)?.zone || 'North Wing';
  const products = exhibitorProfile.products || [];

  // Order matches the layers the stand is built from: floor, walls, signage, pedestals, counter, lighting.
  const steps = [
    { label: 'Booth confirmed on the floor plan', layer: 'Floor and carpet', done: Boolean(exhibitorProfile.assignedBoothId), tab: 'booths' },
    { label: 'Company profile completed', layer: 'Back walls and branding', done: true, tab: 'profile' },
    { label: 'Compliance documents verified', layer: 'Signage with booth ID', done: true, tab: 'documents' },
    { label: `Product showcase live (${products.length})`, layer: 'Product pedestals', done: products.length > 0, tab: 'products' },
    { label: 'Issue the remaining staff passes', layer: 'Reception counter', done: false, tab: 'staff' },
    { label: 'Confirm freight and rigging slot', layer: 'Lighting and power', done: false, tab: 'messages' },
  ];
  const done = steps.filter((s) => s.done).length;
  const ready = Math.round((done / steps.length) * 100);

  const pool = useMemo(() => {
    const out = [{ tone: 'ok', title: 'Lead scanned', meta: `Visitor badge · ${zone}` }];
    products.forEach((p) => out.push({ tone: 'info', title: 'Product viewed', meta: p.name }));
    out.push({ tone: 'ok', title: 'Brochure downloaded', meta: 'Company profile PDF' });
    out.push({ tone: 'warn', title: 'Meeting requested', meta: 'Via organizer desk' });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products.length, zone]);

  const last = [...messages].reverse().find((m) => !m.fromMe);

  const tape = [
    `Booth ${boothId} · ${zone}`,
    `${products.length} product${products.length === 1 ? '' : 's'} live on your public page`,
    `${done} of ${steps.length} build steps complete`,
    'Setup opens Oct 17 · doors open Oct 18',
  ];

  return (
    <div className="portal-stack portal-rise">
      <Masthead name={name} role="Exhibitor desk" marquee={tape} />

      <LedgerStrip
        items={[
          { label: 'Your booth', value: boothId, sub: `${zone} · confirmed` },
          { label: 'Lead scans', value: 1420, bar: 71, sub: '+24% on last month' },
          { label: 'Products live', value: products.length, sub: 'visible on the public page' },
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