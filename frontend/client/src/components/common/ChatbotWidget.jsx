import { Bot, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { chatApi } from '../../services/api';

const GREETING = { id: 'hello', from: 'bot', text: 'Hi! Ask me anything about EventSphere: events, tickets, booths or how to register.' };

/** EventSphere assistant (backend: /chatbot/ask, Gemini). Sirf logged in users ke liye. */
export default function ChatbotWidget() {
  const { user } = useAppState();
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([GREETING]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [msgs, open]);

  // Sign out par chat saaf
  useEffect(() => {
    if (!user) {
      setOpen(false);
      setMsgs([GREETING]);
    }
  }, [user]);

  if (!user) return null;

  const send = async (e) => {
    e.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    setText('');
    setMsgs((m) => [...m, { id: `u${Date.now()}`, from: 'me', text: q }]);
    setBusy(true);
    try {
      const res = await chatApi.ask(q);
      setMsgs((m) => [...m, { id: `b${Date.now()}`, from: 'bot', text: res.reply || 'No answer.' }]);
    } catch (err) {
      const text2 = err.status === 500 ? 'The assistant is unavailable right now. Please try again later.' : err.message;
      setMsgs((m) => [...m, { id: `e${Date.now()}`, from: 'bot', error: true, text: text2 }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[70]">
      {open && (
        <div className={`mb-3 flex h-[440px] w-[min(92vw,360px)] flex-col overflow-hidden rounded-2xl border shadow-[0_24px_70px_rgba(0,0,0,0.6)] ${theme.cardClass}`} role="dialog" aria-label="EventSphere assistant">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white"><Bot className="h-4 w-4" /> EventSphere assistant</div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
          </div>
          <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
            {msgs.map((m) => (
              <div key={m.id} className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs ${m.from === 'me' ? `${theme.sidebarActiveClass} ml-auto` : m.error ? 'border border-rose-500/30 bg-rose-500/10 text-rose-200' : 'border border-white/10 bg-black/30 text-zinc-200'}`}>
                <p className="whitespace-pre-wrap">{m.text}</p>
              </div>
            ))}
            {busy && <div className="text-xs text-zinc-500">Thinking…</div>}
            <div ref={endRef} />
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-white/10 p-3">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Ask a question…" aria-label="Your question" className={`flex-1 rounded-xl border px-3 py-2 text-xs ${theme.inputClass}`} />
            <button type="submit" disabled={busy} aria-label="Send" className={`cursor-pointer rounded-xl px-3.5 py-2 disabled:opacity-60 ${theme.primaryBtnClass}`}><Send className="h-3.5 w-3.5" /></button>
          </form>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close assistant' : 'Open assistant'}
        aria-expanded={open}
        className={`ml-auto flex h-12 w-12 cursor-pointer items-center justify-center rounded-full shadow-lg ${theme.primaryBtnClass}`}
      >
        {open ? <X className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
      </button>
    </div>
  );
}
