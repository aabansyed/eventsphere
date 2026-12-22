import { Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { Card, EmptyState, PageHeader, SearchBox, useFilter } from './AdminUi';

const when = (iso) => new Date(iso).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: 'numeric', minute: '2-digit' });

/** Exhibitors ke saath conversations: list + chat + reply (email bhi jati hai). */
export default function AdminMessages({ globalQuery }) {
  const { theme } = useTheme();
  const { adminThreads, replyToExhibitor, markThreadRead } = useAppState();
  const [selected, setSelected] = useState(null);
  const [text, setText] = useState('');
  const [local, setLocal] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  const q = useFilter(globalQuery, local);

  const threads = adminThreads.filter((t) => !q || [t.name, t.company, t.email, t.lastMessage].some((v) => String(v || '').toLowerCase().includes(q)));
  const current = adminThreads.find((t) => t.exhibitorId === selected) || null;

  useEffect(() => {
    if (!selected && adminThreads.length) setSelected(adminThreads[0].exhibitorId);
  }, [adminThreads, selected]);

  // Thread khulte hi unread messages "read" ho jate hain
  useEffect(() => {
    if (current && current.unread > 0) markThreadRead(current.exhibitorId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.exhibitorId, current?.unread]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [current?.messages.length, selected]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() || !current) return;
    setSending(true);
    setError('');
    const res = await replyToExhibitor(current.exhibitorId, text.trim());
    setSending(false);
    if (res.ok) setText('');
    else setError(res.error);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Messages" subtitle="Conversations with exhibitors. Your reply is also emailed to them." />
      <Card className="!p-0 overflow-hidden">
        {adminThreads.length === 0 ? (
          <EmptyState>No exhibitor has written to you yet.</EmptyState>
        ) : (
          <div className="grid min-h-[480px] grid-cols-1 md:grid-cols-[300px_1fr]">
            <div className="border-b border-white/10 md:border-b-0 md:border-r">
              <div className="p-3"><SearchBox value={local} onChange={setLocal} placeholder="Search exhibitors…" /></div>
              <ul className="max-h-[420px] overflow-y-auto">
                {threads.map((t) => (
                  <li key={t.exhibitorId}>
                    <button
                      type="button"
                      onClick={() => setSelected(t.exhibitorId)}
                      className={`w-full cursor-pointer border-t border-white/5 px-4 py-3 text-left transition hover:bg-white/5 ${selected === t.exhibitorId ? 'bg-white/[0.07]' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-white">{t.company || t.name}</span>
                        {t.unread > 0 && <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${theme.primaryBtnClass}`}>{t.unread}</span>}
                      </div>
                      <div className="truncate text-xs text-zinc-400">{t.lastMessage}</div>
                      <div className="mt-0.5 text-[10px] text-zinc-600">{when(t.lastAt)}</div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col">
              {current && (
                <>
                  <div className="border-b border-white/10 px-5 py-3">
                    <div className="text-sm font-semibold text-white">{current.company || current.name}</div>
                    <div className="text-xs text-zinc-400">{current.name} · {current.email}</div>
                  </div>
                  <div className="max-h-[340px] flex-1 space-y-3 overflow-y-auto px-5 py-4">
                    {current.messages.map((m) => (
                      <div key={m.id} className={`max-w-[80%] rounded-2xl p-3.5 text-xs ${m.fromMe ? `${theme.sidebarActiveClass} ml-auto` : 'border border-white/10 bg-black/30 text-zinc-200'}`}>
                        <div className="mb-1 flex items-center justify-between gap-3 text-[10px] opacity-75">
                          <span>{m.fromMe ? 'You' : m.sender}{m.exhibitionName ? ` · ${m.exhibitionName}` : ''}{m.topic === 'complaint' ? ' · COMPLAINT' : ''}</span>
                          <span>{when(m.createdAt)}</span>
                        </div>
                        {!m.fromMe && m.subject && <div className="mb-1 font-semibold">{m.subject}</div>}
                        <p className="whitespace-pre-wrap">{m.text}</p>
                      </div>
                    ))}
                    <div ref={endRef} />
                  </div>
                  {error && <p role="alert" className="px-5 pb-1 text-xs text-rose-300">{error}</p>}
                  <form onSubmit={send} className="flex gap-2 border-t border-white/10 p-3">
                    <input
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      maxLength={2000}
                      placeholder={`Reply to ${current.name}…`}
                      aria-label="Reply"
                      className={`flex-1 rounded-xl border px-4 py-2.5 text-sm ${theme.inputClass}`}
                    />
                    <button type="submit" disabled={sending} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-60 ${theme.primaryBtnClass}`}>
                      <Send className="h-3.5 w-3.5" /> {sending ? 'Sending…' : 'Send'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
