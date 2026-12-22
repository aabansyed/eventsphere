import { Check, X } from 'lucide-react';
import { formatDate } from '../../config/exhibitions';
import TiltCard from '../motion/TiltCard';

/** Applications as perforated ticket stubs; decisions get a rubber stamp. */
export default function ApprovalStubs({ apps, onReview, onOpen }) {
  const pending = apps.filter((a) => a.status === 'Pending').length;
  return (
    <section>
      <div className="stubs-head">
        <div>
          <div className="portal-label">Desk</div>
          <h2 className="portal-h2">Exhibitions & applications awaiting a decision</h2>
        </div>
        <button type="button" className="stubs-link" onClick={onOpen}>
          Open full queue · {pending} pending
        </button>
      </div>
      <div className="stubs-grid">
        {apps.map((a, i) => (
          <TiltCard key={a.id} max={4} className="fx-tilt">
          <article className="stub portal-card" style={{ '--i': i }}>
            <div className="stub-main">
              <span className="stub-mono">{a.companyName.charAt(0)}</span>
              <div className="min-w-0">
                <div className="stub-name">{a.companyName}</div>
                <div className="stub-sub">{a.contactName} · {a.category}</div>
                <div className="stub-sub">{a.expoName}</div>
                {a.kind === 'exhibition' && (
                  <div className="stub-sub">
                    {a.type} · {a.fee === 'Paid' ? `Paid $${a.feeAmount}` : 'Free'} · {formatDate(a.date)} · {a.timeSlot}
                  </div>
                )}
              </div>
            </div>
            <div className="stub-side">
              <div className="portal-label">Booth</div>
              <div className="portal-num stub-booth">{a.preferredBooth}</div>
              <div className="stub-size">{a.boothSize}</div>
              {a.status === 'Pending' ? (
                <div className="stub-actions">
                  <button type="button" className="is-ok" onClick={() => onReview(a.id, 'Approved', a.preferredBooth)} aria-label={`Approve ${a.companyName}`}>
                    <Check className="w-4 h-4" />
                  </button>
                  <button type="button" className="is-no" onClick={() => onReview(a.id, 'Rejected')} aria-label={`Decline ${a.companyName}`}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : null}
            </div>
            {a.status !== 'Pending' && (
              <div className={`stamp ${a.status === 'Approved' ? 'is-ok' : 'is-no'}`}>
                {a.status === 'Approved' ? 'Approved' : 'Declined'}
              </div>
            )}
            {a.status === 'Pending' && <div className="stub-wait"><i className="portal-pulse" />Awaiting review</div>}
          </article>
          </TiltCard>
        ))}
      </div>
    </section>
  );
}