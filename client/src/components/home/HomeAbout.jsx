import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Building2, Users } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { HOME_IMAGES } from '../../config/homeImages';
import { useTheme } from '../../context/ThemeContext';
import Img from '../common/Img';
import CountUp from '../motion/CountUp';
import Magnetic from '../motion/Magnetic';
import Parallax from '../motion/Parallax';
import Reveal from '../motion/Reveal';

const STATS = [
  { value: '500+', label: 'Expos hosted' },
  { value: '250K+', label: 'Verified delegates' },
  { value: '50+', label: 'Countries' },
  { value: '99.9%', label: 'Platform uptime' },
];

const AUDIENCES = [
  { icon: Users, title: 'For Attendees', desc: 'Discover expos, register in seconds and plan a personal schedule.' },
  { icon: Building2, title: 'For Exhibitors', desc: 'Reserve a booth, submit documents and meet qualified buyers.' },
  { icon: Users, title: 'For Organizers', desc: 'Approve applications, build agendas and watch live analytics.' },
];

export default function HomeAbout() {
  const { theme } = useTheme();
  const lineRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: lineRef, offset: ['start 0.85', 'end 0.6'] });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className={`border-t border-white/10 px-6 py-28 lg:px-12 ${theme.surfaceClass}`}>
      <div className="mx-auto max-w-[1380px]">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal x={-40} y={0}>
            <Parallax className="h-[460px] rounded-[28px] border border-white/10 sm:h-[560px]">
              <Img image={HOME_IMAGES.about} alt="Delegates networking at an expo" className="h-full w-full object-cover" />
            </Parallax>
          </Reveal>

          <div className="space-y-7">
            <Reveal>
              <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>About</span>
              <h2 className="mt-2 text-4xl font-bold leading-[1.1] text-white sm:text-5xl">
                Built by people who have stood on the expo floor.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className={`max-w-xl text-base leading-relaxed ${theme.textMutedClass}`}>
                EventSphere powers international trade shows, from the first booth application to the last badge
                scan, with one platform for attendees, exhibitors and organizers.
              </p>
            </Reveal>

            <div className="grid grid-cols-2 gap-6 pt-2">
              {STATS.map((s, i) => (
                <Reveal key={s.label} delay={0.15 + i * 0.08} y={20}>
                  <div className="border-l border-white/15 pl-4">
                    <div className="text-4xl font-bold text-white">
                      <CountUp value={s.value} />
                    </div>
                    <div className={`mt-1 text-xs ${theme.textMutedClass}`}>{s.label}</div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.3}>
              <Magnetic>
                <Link
                  to="/about"
                  className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm ${theme.primaryBtnClass}`}
                >
                  More about EventSphere <ArrowRight className="h-4 w-4" />
                </Link>
              </Magnetic>
            </Reveal>
          </div>
        </div>

        {/* Audiences with a line that draws itself on scroll */}
        <div ref={lineRef} className="relative mt-24 grid gap-6 pt-10 md:grid-cols-3">
          <div className="absolute inset-x-0 top-0 hidden h-[2px] bg-white/10 md:block">
            <motion.div
              style={{ scaleX: lineScale }}
              className="h-full origin-left bg-gradient-to-r from-[#D4AF37] to-[#42D6C5]"
            />
          </div>
          {AUDIENCES.map((a, i) => {
            const Icon = a.icon;
            return (
              <Reveal key={a.title} delay={i * 0.14}>
                <div className={`h-full rounded-2xl border p-6 ${theme.cardClass}`}>
                  <span className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl border ${theme.iconBoxClass}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mb-2 text-lg font-bold text-white">{a.title}</h3>
                  <p className={`text-sm leading-relaxed ${theme.textMutedClass}`}>{a.desc}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}