import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, ArrowUpRight, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import roccoAvatar from '../../assets/rocco-avatar.webp';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { askRocco, ROCCO_IS_DEMO } from '../../services/rocco';
import './rocco.css';

const SUGGESTIONS = ['Upcoming events', 'Which events are free?', 'How many seats are left?', 'Workshop schedule'];

// Chat sirf attendee website par; auth aur dashboard pages par nahi
const HIDDEN_ON = ['/dashboard', '/signin', '/get-started', '/register'];

// Rocco ki har pose yahan se khud-ba-khud mil jati hai — naya pose add karna ho to bas
// `../../assets/rocco-poses/` folder mein ek nayi webp/png file daal do (background transparent/
// cutout, rocco-avatar.webp jaisi), code mein kuch badalne ki zaroorat nahi.
const POSE_MODULES = import.meta.glob('../../assets/rocco-poses/*.{webp,png,jpg,jpeg}', {
  eager: true,
  import: 'default',
});
const ROCCO_POSES = Object.keys(POSE_MODULES)
  .sort()
  .map((k) => POSE_MODULES[k]);
if (ROCCO_POSES.length === 0) ROCCO_POSES.push(roccoAvatar);

// Kitni der mein pose badle (ms). Reduced-motion chahne walon ke liye cycling band.
const POSE_INTERVAL = 4500;
const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useRoccoPose() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (ROCCO_POSES.length < 2 || prefersReducedMotion) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % ROCCO_POSES.length), POSE_INTERVAL);
    return () => clearInterval(id);
  }, []);
  return ROCCO_POSES[index];
}

// Ek pose se doosri pose mein crossfade (dono image ek dusre ke upar fade hoti hain)
function RoccoPoseStage({ className, size, alt }) {
  const pose = useRoccoPose();
  return (
    <span className={`rocco-pose-stage ${className || ''}`}>
      <AnimatePresence initial={false}>
        <motion.img
          key={pose}
          src={pose}
          alt={alt || ''}
          width={size}
          height={size}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: 'easeInOut' }}
        />
      </AnimatePresence>
    </span>
  );
}

export default function RoccoChat() {
  const { themeId } = useTheme();
  const { expos, sessions, getSeatsLeft } = useAppState();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [lifted, setLifted] = useState(false);
  const abortRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  const hidden = HIDDEN_ON.some((p) => pathname.startsWith(p));

  // Footer ke "Back to top" button ko na dhake
  useEffect(() => {
    const onScroll = () =>
      setLifted(window.scrollY > 200 && window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 90);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open]);

  useEffect(() => {
    if (!open) return undefined;
    // Phone par keyboard khud na khule
    if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = async (text) => {
    const question = text.trim();
    if (!question || busy) return;
    const history = messages.filter((m) => !m.error).map((m) => ({ role: m.role, content: m.text }));
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: 'user', text: question }]);
    setInput('');
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;
    let reply;
    try {
      const res = await askRocco(question, { history, signal: controller.signal, expos, sessions, getSeatsLeft });
      reply = { text: res.answer, sources: res.sources };
    } catch (err) {
      if (err.name === 'AbortError') return;
      reply = { text: 'Sorry, I could not reach the server. Please try again.', error: true };
    }
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: 'assistant', ...reply }]);
    setBusy(false);
  };

  const reset = () => {
    abortRef.current?.abort();
    setMessages([]);
    setBusy(false);
    setInput('');
  };

  // Phone par link dabane ke baad chat band, warna page dikhta nahi
  const onSourceClick = () => window.matchMedia('(max-width: 639px), (max-height: 500px)').matches && setOpen(false);

  if (hidden) return null;

  return (
    <div className={`rocco ${themeId === 'noirModern' ? 'rocco-noir' : 'rocco-luxe'}`}>
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Rocco assistant"
            className="rocco-panel"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="rocco-head">
              <RoccoPoseStage size={46} />
              <div className="rocco-title">
                <h2>Rocco</h2>
                <p>EventSphere concierge</p>
              </div>
              <button type="button" onClick={reset} disabled={!messages.length} aria-label="New chat" title="New chat">
                <RotateCcw />
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" title="Close">
                <X />
              </button>
            </header>

            <div ref={listRef} className="rocco-list" data-lenis-prevent aria-live="polite">
              {!messages.length && (
                <div className="rocco-welcome">
                  <h3>
                    How may I <em>help you?</em>
                  </h3>
                  <p>Ask about events, dates, venues, passes, seats and workshops.</p>
                  <div className="rocco-chips">
                    {SUGGESTIONS.map((s) => (
                      <button key={s} type="button" onClick={() => send(s)}>
                        {s}
                        <ArrowUpRight />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m) => (
                <div key={m.id} className={`rocco-msg ${m.role === 'user' ? 'is-user' : 'is-bot'} ${m.error ? 'is-error' : ''}`}>
                  <div className="rocco-bubble">{m.text}</div>
                  {m.sources?.length > 0 && (
                    <div className="rocco-sources">
                      <span>Sources</span>
                      {m.sources.map((s) =>
                        s.url?.startsWith('/') && !s.url.startsWith('//') ? (
                          <Link key={s.url} to={s.url} onClick={onSourceClick}>
                            {s.title}
                          </Link>
                        ) : /^https?:\/\//i.test(s.url || '') ? (
                          <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">
                            {s.title}
                          </a>
                        ) : null
                      )}
                    </div>
                  )}
                </div>
              ))}

              {busy && (
                <div className="rocco-msg is-bot">
                  <div className="rocco-bubble rocco-typing" aria-label="Rocco is typing">
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
              )}
            </div>

            <form
              className="rocco-form"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <div className="rocco-inputwrap">
                <textarea
                  ref={inputRef}
                  rows={1}
                  maxLength={500}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  placeholder="Ask Rocco anything…"
                  aria-label="Message Rocco"
                />
                <button type="submit" disabled={!input.trim() || busy} aria-label="Send message">
                  <ArrowUp />
                </button>
              </div>
              <small>{ROCCO_IS_DEMO ? 'Demo mode: answers come from basic site search.' : 'Rocco can make mistakes. Check event details.'}</small>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        className={`rocco-launcher ${open ? 'is-open' : ''} ${lifted ? 'is-lifted' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? 'Close Rocco chat' : 'Chat with Rocco'}
      >
        {open ? <X /> : <RoccoPoseStage size={42} />}
        {!open && <span>Ask Rocco</span>}
      </button>
    </div>
  );
}