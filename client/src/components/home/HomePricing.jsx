import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import Magnetic from '../motion/Magnetic';
import Reveal from '../motion/Reveal';
import TiltCard from '../motion/TiltCard';

// Prices mockData ke floor-plan booths se liye gaye hain. Features apni marzi se badal sakte hain.
const PLANS = [
  {
    name: 'Standard',
    size: '3 × 3 m stand',
    price: '$2,600',
    note: 'per expo',
    desc: 'A compact, ready-to-use stand for first-time exhibitors.',
    features: ['16A standard power', 'Company listing in the directory', 'Booth shown on the live floor plan', '2 exhibitor badges'],
    cta: 'Reserve a Standard booth',
    to: '/get-started?role=exhibitor',
  },
  {
    name: 'Corner',
    size: '6 × 3 m, two open sides',
    price: '$4,200',
    note: 'per expo',
    desc: 'More frontage and more footfall at the end of an aisle.',
    features: ['32A single-phase power', 'Two open sides', 'Priority placement on the floor plan', '4 exhibitor badges'],
    cta: 'Reserve a Corner booth',
    to: '/get-started?role=exhibitor',
  },
  {
    name: 'Premium',
    size: '6 × 6 m island',
    price: '$6,800',
    note: 'per expo',
    popular: true,
    desc: 'A four-sided island that anchors the hall and draws the crowd.',
    features: ['3-phase 63A power', 'Four open sides', 'Featured placement and lead scanning', '8 exhibitor badges'],
    cta: 'Reserve a Premium booth',
    to: '/get-started?role=exhibitor',
  },
  {
    name: 'Pavilion',
    size: 'Custom footprint',
    price: 'Custom',
    note: 'tailored quote',
    desc: 'A branded pavilion for a country, sector or group of companies.',
    features: ['Shared and branded build', 'Dedicated organizer contact', 'Custom layout and signage', 'Badges by agreement'],
    cta: 'Talk to the organizers',
    to: '/contact',
  },
];

export default function HomePricing() {
  const { theme } = useTheme();
  return (
    <section className="px-6 py-28 lg:px-12">
      <div className="mx-auto max-w-[1380px]">
        <Reveal className="mx-auto mb-14 max-w-2xl text-center">
          <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>
            Booth packages
          </span>
          <h2 className="mt-2 text-4xl leading-[1.1] text-white sm:text-5xl">Pick the space that fits your brand.</h2>
          <p className={`mt-4 text-base leading-relaxed ${theme.textMutedClass}`}>
            Starting rates per expo. Live availability and exact booth numbers are on the interactive floor plan.
          </p>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((plan, i) => (
            <Reveal key={plan.name} delay={i * 0.1} className="h-full">
              <TiltCard className="h-full" max={4}>
                <div
                  className={`relative flex h-full flex-col rounded-3xl border p-7 ${theme.cardClass} ${
                    plan.popular ? 'ring-1 ring-[#D4AF37]/50 xl:-translate-y-3' : ''
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute -top-3 left-7 rounded-full bg-gradient-to-r from-[#E5C158] to-[#B89024] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#171717]">
                      Most popular
                    </span>
                  )}
                  <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
                  <p className={`mt-1 text-xs ${theme.textMutedClass}`}>{plan.size}</p>

                  <div className="mt-6 flex items-baseline gap-2">
                    <span className="font-display text-5xl text-white">{plan.price}</span>
                    <span className={`text-xs ${theme.textMutedClass}`}>{plan.note}</span>
                  </div>
                  <p className={`mt-3 text-sm leading-relaxed ${theme.textMutedClass}`}>{plan.desc}</p>

                  <ul className="mt-6 flex-1 space-y-2.5 border-t border-white/10 pt-6">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm text-zinc-300">
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${theme.accentTextClass}`} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <Magnetic className="mt-7 block">
                    <Link
                      to={plan.to}
                      className={`flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm ${
                        plan.popular ? theme.primaryBtnClass : theme.outlineBtnClass
                      }`}
                    >
                      {plan.cta} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Magnetic>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2} className="mt-10 text-center">
          <Link to="/features/live-booth-mapping" className={`text-sm font-medium ${theme.accentTextClass} hover:underline`}>
            See live availability on the floor plan →
          </Link>
        </Reveal>
      </div>
    </section>
  );
}