import { CornerDownLeft, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { chatKey } from '../../utils/chat';

const MAX_PER_GROUP = 4;

const same = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();

/** Role ke hisaab se searchable cheezein: { group, title, sub, tab | to, text } */
function useSearchIndex(variant, pages) {
  const state = useAppState();
  const { user, expos = [], exhibitors = [], users = [], contactLeads = [], applications = [], conversations = {} } = state;
  const item = (group, title, sub, target, ...extra) => ({
    group,
    title: String(title || ''),
    sub: sub || '',
    ...target,
    text: [title, sub, ...extra].filter(Boolean).join(' ').toLowerCase(),
  });

  const list = pages.map((p) => item('Pages', p.label, 'Open page', { tab: p.id, page: true }));

  if (variant === 'admin') {
    expos.forEach((e) =>
      list.push(item('Events', e.title, [e.city, e.date].filter(Boolean).join(' · '), { tab: 'events' }, e.venue, e.exhibitorName, e.type, e.boothId))
    );
    exhibitors.forEach((x) =>
      list.push(item('Exhibitors', x.name, [x.category, x.boothId].filter(Boolean).join(' · '), { tab: 'exhibitors' }, x.email, x.city, x.country))
    );
    users.forEach((u) => list.push(item('People', u.name, u.email, { tab: 'attendees' }, u.role)));
    contactLeads.forEach((l) => list.push(item('Contact leads', l.name, l.subject || l.email, { tab: 'leads' }, l.email, l.category, l.ticketId)));
    applications.forEach((a) =>
      a.kind === 'exhibition'
        ? list.push(item('Exhibition requests', a.topic, `${a.companyName} · ${a.status}`, { tab: 'applications' }, a.contactName, a.boothId))
        : list.push(item('Exhibitor requests', a.companyName, `${a.contactName} · ${a.status}`, { tab: 'exhibitor-requests' }, a.email, a.category))
    );
  } else {
    applications
      .filter((a) => a.kind === 'exhibition' && same(a.email, user?.email))
      .forEach((a) => list.push(item('My exhibitions', a.topic, `${a.type} · ${a.status}`, { tab: 'exhibitions' }, a.boothId)));
    expos.forEach((e) =>
      list.push(item('Events', e.title, [e.city, e.date].filter(Boolean).join(' · '), { to: `/events/${e.id}` }, e.venue, e.category))
    );
    (conversations[chatKey(user?.email)] || []).forEach((m) => list.push(item('Messages', m.text, m.sender, { tab: 'messages' })));
  }
  return list;
}

export default function PortalSearch({ variant, pages, value, onChange, onSelectTab }) {
  const { theme, themeId } = useTheme();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const index = useSearchIndex(variant, pages);
  const isLuxe = themeId === 'midnightLuxe';

  const q = value.trim().toLowerCase();
  const counts = {};
  const results = (q ? index.filter((r) => r.text.includes(q)) : index.filter((r) => r.page)).filter((r) => {
    counts[r.group] = (counts[r.group] || 0) + 1;
    return !q || counts[r.group] <= MAX_PER_GROUP;
  });
  const current = Math.min(active, Math.max(results.length - 1, 0));

  // Ctrl/⌘ + K se search focus, bahar click se band
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    const onDown = (e) => !boxRef.current?.contains(e.target) && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, []);

  const choose = (r) => {
    setOpen(false);
    inputRef.current?.blur();
    if (r.to) {
      navigate(r.to);
      return;
    }
    // Page kholne par filter saaf; record kholne par us naam se filter
    onChange(r.page ? '' : r.title);
    onSelectTab(r.tab);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive(Math.min(current + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(Math.max(current - 1, 0));
    } else if (e.key === 'Enter' && open && results[current]) {
      e.preventDefault();
      choose(results[current]);
    }
  };

  return (
    <div ref={boxRef} className="relative w-full min-w-0">
      <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls="portal-search-results"
        aria-label="Search portal"
        autoComplete="off"
        maxLength={80}
        value={value}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
        placeholder="Search anything..."
        className={`w-full pl-10 pr-8 sm:pr-14 py-2 rounded-xl text-xs sm:text-sm border ${theme.inputClass}`}
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            onChange('');
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      ) : (
        <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2">
          Ctrl K
        </span>
      )}

      {open && (
        <div
          id="portal-search-results"
          role="listbox"
          data-lenis-prevent
          className={`fixed inset-x-3 top-[66px] sm:absolute sm:inset-x-0 sm:top-full sm:mt-2 max-h-[60vh] overflow-y-auto rounded-2xl border p-2 shadow-2xl z-50 ${
            isLuxe ? 'bg-[#161616] border-[#D4AF37]/30' : 'bg-[#0F1A2E] border-[#477BFF]/35'
          }`}
        >
          {results.length === 0 && <p className="px-3 py-6 text-center text-xs text-zinc-400">No results for “{value.trim()}”</p>}
          {results.map((r, i) => (
            <div key={`${r.group}-${r.title}-${i}`}>
              {r.group !== results[i - 1]?.group && (
                <p className={`px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${theme.accentTextClass}`}>{r.group}</p>
              )}
              <button
                type="button"
                role="option"
                aria-selected={i === current}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(r)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left cursor-pointer ${i === current ? 'bg-white/10' : ''}`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm text-white">{r.title}</span>
                  <span className="block truncate text-[11px] text-zinc-400">{r.sub}</span>
                </span>
                {i === current && <CornerDownLeft className="w-3.5 h-3.5 shrink-0 text-zinc-400" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}