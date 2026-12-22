import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import Reveal from '../motion/Reveal';
import { UnderlineTabs } from './Tabs';

function Item({ q, a, index, open, onToggle, accent }) {
  return (
    <div className="border-b border-white/10">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="group flex w-full cursor-pointer items-start gap-5 py-6 text-left"
      >
        <span className={`font-display pt-0.5 text-xl italic ${open ? accent : 'text-zinc-600'} transition-colors`}>
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className={`flex-1 text-lg leading-snug transition-colors sm:text-xl ${open ? 'text-white' : 'text-zinc-200 group-hover:text-white'}`}>
          {q}
        </span>
        <span
          className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
            open ? 'rotate-45 border-white/40 text-white' : 'border-white/15 text-zinc-400 group-hover:border-white/40'
          }`}
        >
          <Plus className="h-4 w-4" />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="max-w-2xl pb-7 pl-[3.2rem] pr-10 text-[15px] leading-relaxed text-zinc-400">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Accordion FAQ. Do tareeqe:
 *  - groups = [{ label, items: [{ q, a }] }] -> upar category tabs
 *  - items  = [{ q, a }]                      -> sirf ek list
 */
export default function FAQ({
  groups,
  items,
  eyebrow = 'FAQ',
  title = 'Questions, answered.',
  intro = 'Everything you need to know before you get started.',
  tabsId = 'faq',
  bordered = true,
}) {
  const { theme, themeId } = useTheme();
  const accent = themeId === 'midnightLuxe' ? 'text-[#D4AF37]' : 'text-[#42D6C5]';
  const [tab, setTab] = useState(groups?.[0]?.label);
  const [openIndex, setOpenIndex] = useState(0);

  const list = groups ? groups.find((g) => g.label === tab)?.items || [] : items || [];

  return (
    <section className={`px-6 py-28 lg:px-12 ${bordered ? 'border-t border-white/10' : ''}`}>
      <div className="mx-auto grid max-w-[1380px] gap-14 lg:grid-cols-12">
        {/* Left: heading */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${theme.accentTextClass}`}>
                {eyebrow}
              </span>
              <h2 className="mt-3 text-5xl leading-[1.05] text-white sm:text-6xl">{title}</h2>
              <p className={`mt-5 max-w-xs text-sm leading-relaxed ${theme.textMutedClass}`}>{intro}</p>
              <Link to="/contact" className="group mt-8 inline-flex items-center gap-2 text-sm font-medium text-white">
                <span className="underline-offset-4 group-hover:underline">Still have a question? Contact us</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>
        </div>

        {/* Right: accordion */}
        <div className="lg:col-span-8">
          {groups && (
            <div className="mb-2 border-b border-white/10">
              <UnderlineTabs
                id={tabsId}
                value={tab}
                onChange={(label) => {
                  setTab(label);
                  setOpenIndex(0);
                }}
                tabs={groups.map((g) => ({ id: g.label, label: g.label }))}
              />
            </div>
          )}
          {!groups && <div className="border-t border-white/10" />}
          <div>
            {list.map((it, i) => (
              <Item
                key={`${tab}-${it.q}`}
                q={it.q}
                a={it.a}
                index={i}
                open={openIndex === i}
                onToggle={() => setOpenIndex(openIndex === i ? -1 : i)}
                accent={accent}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}