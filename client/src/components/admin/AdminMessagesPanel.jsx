import { ChevronDown, MessageSquare, Search, Send } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { chatKey, chatTime, dayLabel, initials } from '../../utils/chat';
import { clean, rateLimit, validateText } from '../../utils/validation';
import './messages.css';

const QUICK = [
  'Your booth setup is confirmed.',
  'Please upload your compliance documents.',
  'Setup opens Oct 17 at 8:00 AM.',
  'Thanks, we will get back to you shortly.',
];

function readAccounts() {
  try {
    return JSON.parse(localStorage.getItem('eventsphere_accounts') || '[]');
  } catch {
    return [];
  }
}

/** Organizer inbox: pick any exhibitor from the dropdown and chat. Messages land in that exhibitor's portal. */
export default function AdminMessagesPanel({ searchQuery = '' }) {
  const { theme } = useTheme();
  const { user, exhibitors, exhibitorProfiles, conversations, sendChat, markChatRead, adminUnreadByKey } = useAppState();

  // Everyone the organizer can write to: directory exhibitors + exhibitors who signed up.
  const people = useMemo(() => {
    const accounts = readAccounts();
    const hasAccount = (key) => accounts.some((a) => a.role === 'exhibitor' && chatKey(a.email) === key);
    const map = new Map();
    exhibitors.forEach((e) => {
      const key = chatKey(e.email);
      if (key) map.set(key, { key, name: e.name, email: e.email, booth: e.boothId, category: e.category });
    });
    Object.entries(exhibitorProfiles || {}).forEach(([key, p]) => {
      if (!map.has(key)) map.set(key, { key, name: p.companyName || key, email: key, booth: p.assignedBoothId, category: p.category });
    });
    accounts
      .filter((a) => a.role === 'exhibitor')
      .forEach((a) => {
        const key = chatKey(a.email);
        if (!map.has(key)) map.set(key, { key, name: a.name, email: a.email, booth: null, category: '' });
      });
    return [...map.values()].map((p) => {
      const list = conversations[p.key] || [];
      return { ...p, last: list[list.length - 1], unread: adminUnreadByKey[p.key] || 0, hasAccount: hasAccount(p.key) };
    });
  }, [exhibitors, exhibitorProfiles, conversations, adminUnreadByKey]);

  const sorted = useMemo(
    () =>
      [...people].sort(
        (a, b) =>
          (b.unread > 0) - (a.unread > 0) ||
          (b.last ? new Date(b.last.at) : 0) - (a.last ? new Date(a.last.at) : 0) ||
          a.name.localeCompare(b.name)
      ),
    [people]
  );

  const [selectedKey, setSelectedKey] = useState(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(searchQuery);
  useEffect(() => {
    setQ(searchQuery);
  }, [searchQuery]);
  const [active, setActive] = useState(0);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const wrapRef = useRef(null);
  const scrollRef = useRef(null);

  // Start on the first exhibitor with unread messages, otherwise the first one.
  useEffect(() => {
    if (!selectedKey && sorted.length) setSelectedKey(sorted[0].key);
  }, [sorted, selectedKey]);

  const selected = people.find((p) => p.key === selectedKey);
  const thread = (selectedKey && conversations[selectedKey]) || [];

  // Opening a thread (or receiving a message while it is open) marks the exhibitor's messages as seen.
  useEffect(() => {
    if (selectedKey && (adminUnreadByKey[selectedKey] || 0) > 0) markChatRead(selectedKey, 'admin');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey, conversations]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [selectedKey, thread.length]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => wrapRef.current && !wrapRef.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const filtered = sorted.filter((p) => `${p.name} ${p.email} ${p.booth || ''} ${p.category || ''}`.toLowerCase().includes(q.trim().toLowerCase()));

  const choose = (p) => {
    setSelectedKey(p.key);
    setOpen(false);
    setQ('');
    setErr('');
  };

  const onMenuKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, filtered.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' && filtered[active]) { e.preventDefault(); choose(filtered[active]); }
    else if (e.key === 'Escape') setOpen(false);
  };

  const send = (e) => {
    e?.preventDefault();
    const body = clean(text);
    if (!body || !selected) return;
    const invalid = validateText(body, { label: 'Message', max: 500 });
    if (invalid) return setErr(invalid);
    const rl = rateLimit('admin-chat', 30, 60 * 1000);
    if (!rl.ok) return setErr('You are sending messages too quickly. Please wait a moment.');
    sendChat({ exhibitorKey: selected.key, from: 'admin', sender: `${user?.name || 'Organizer'} (Organizer)`, text: body });
    setText('');
    return setErr('');
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) send(e);
  };

  let lastDay = '';
  return (
    <div className={`am rounded-2xl border p-6 ${theme.cardClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg font-bold text-white">Messages</h2>
          <p className="text-xs text-zinc-400 mt-0.5">Choose an exhibitor and chat. Your messages appear in their portal under Messages &rarr; Organizer Desk.</p>
        </div>
        <span className="am-pill">{people.length} exhibitors</span>
      </div>

      <div className="am-grid">
        {/* ---- dropdown ---- */}
        <div className="am-dd" ref={wrapRef}>
          <button
            type="button"
            className="am-dd-btn"
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => { setOpen((o) => !o); setActive(0); }}
          >
            {selected ? (
              <>
                <span className="am-av">{initials(selected.name)}</span>
                <span className="am-dd-main">
                  <b>{selected.name}</b>
                  <small>{selected.email}{selected.booth ? ` · Booth ${selected.booth}` : ''}</small>
                </span>
                {selected.unread > 0 && <span className="am-badge">{selected.unread}</span>}
              </>
            ) : (
              <span className="am-dd-main"><b>Select an exhibitor</b><small>Pick who you want to message</small></span>
            )}
            <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>

          {open && (
            <div className="am-menu" role="listbox" aria-label="Exhibitors">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute right-4 top-1/2 -translate-y-1/2" />
                <input
                  className="am-search"
                  autoFocus
                  value={q}
                  onChange={(e) => { setQ(e.target.value); setActive(0); }}
                  onKeyDown={onMenuKey}
                  placeholder="Search exhibitor, booth or email…"
                  aria-label="Search exhibitors"
                />
              </div>
              <div className="am-list">
                {filtered.length === 0 && <div className="am-empty">No exhibitor matches “{q}”.</div>}
                {filtered.map((p, i) => (
                  <button
                    key={p.key}
                    type="button"
                    role="option"
                    aria-selected={p.key === selectedKey}
                    className={`am-opt ${i === active ? 'is-active' : ''} ${p.key === selectedKey ? 'is-selected' : ''}`}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(p)}
                  >
                    <span className="am-av">{initials(p.name)}</span>
                    <span className="am-dd-main">
                      <b>{p.name}{p.booth ? <span className="am-pill" style={{ marginLeft: 8 }}>{p.booth}</span> : null}</b>
                      <small>{p.last ? `${p.last.from === 'admin' ? 'You: ' : ''}${p.last.text}` : 'No messages yet'}</small>
                    </span>
                    {p.last && <time>{chatTime(p.last.at, { withTime: false })}</time>}
                    {p.unread > 0 && <span className="am-badge">{p.unread}</span>}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ---- thread ---- */}
        {selected && (
          <div className="am-thread">
            <div className="am-thread-head">
              <span className="am-av">{initials(selected.name)}</span>
              <div className="am-dd-main">
                <b className="text-white text-sm">{selected.name}</b>
                <small className="text-zinc-400 text-xs block">{selected.category || 'Exhibitor'}{selected.booth ? ` · Booth ${selected.booth}` : ''}</small>
              </div>
              <span className={`am-pill ${selected.hasAccount ? 'ok' : 'warn'}`}>
                {selected.hasAccount ? 'Portal account active' : 'No portal account yet'}
              </span>
            </div>

            <div className="am-scroll" ref={scrollRef} aria-live="polite">
              {thread.length === 0 && (
                <div className="am-empty" style={{ margin: 'auto' }}>
                  <MessageSquare className="w-8 h-8 mx-auto mb-3 opacity-50" />
                  No messages with {selected.name} yet.<br />Say hello below.
                </div>
              )}
              {thread.map((m) => {
                const label = dayLabel(m.at);
                const showDay = label !== lastDay;
                lastDay = label;
                const mine = m.from === 'admin';
                return (
                  <div key={m.id} className="contents">
                    {showDay && <span className="am-day">{label}</span>}
                    <div className={`am-msg ${mine ? 'out' : 'in'}`}>
                      {!mine && <div className="text-[11px] font-semibold opacity-70 mb-0.5">{m.sender}</div>}
                      {m.text}
                      <div className="am-meta">
                        <span>{chatTime(m.at)}</span>
                        {mine && <span className={m.readAt ? 'am-seen' : ''}>{m.readAt ? '✓✓ Seen' : '✓ Delivered'}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form className="am-compose" onSubmit={send}>
              <div className="am-chips">
                {QUICK.map((t) => (
                  <button key={t} type="button" onClick={() => setText(t)}>{t}</button>
                ))}
              </div>
              <div className="am-row">
                <textarea
                  rows={1}
                  maxLength={500}
                  value={text}
                  onChange={(e) => { setText(e.target.value); setErr(''); }}
                  onKeyDown={onKey}
                  placeholder={`Message ${selected.name}…`}
                  aria-label={`Message ${selected.name}`}
                />
                <button type="submit" className="am-send" disabled={!clean(text)}>
                  <Send className="w-4 h-4" /> Send
                </button>
              </div>
              <div className="am-foot">
                <span className={err ? 'am-err' : ''}>{err || 'Enter to send · Shift + Enter for a new line'}</span>
                <span>{text.length}/500</span>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}