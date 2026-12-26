import gsap from 'gsap';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Slider from 'smooothy';
import ArcShowcase from './ArcShowcase';
import Model3D, { modelsFor } from './Model3D';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

// har model ke liye vintage rang: [beech, kinara] aur pattern
const VINTAGE = {
  camera: ['#c9a77c', '#4a2f1d', 'rays'],
  car: ['#a9bcae', '#24423c', 'stripes'],
  stall: ['#e3c88f', '#7a4a1e', 'rays'],
  robot: ['#9fb3bd', '#1f3a4d', 'grid'],
  ai: ['#b8706a', '#3c1518', 'rings'],
  building: ['#e8d8b4', '#6b6a3f', 'rings'],
};
const INK = 'rgba(255,244,214,0.13)';
const PATTERNS = {
  rays: `repeating-conic-gradient(from 0deg at 50% 50%, ${INK} 0deg 7deg, transparent 7deg 18deg)`,
  stripes: `repeating-linear-gradient(115deg, ${INK} 0 16px, transparent 16px 46px)`,
  grid: `repeating-linear-gradient(0deg, ${INK} 0 1px, transparent 1px 34px), repeating-linear-gradient(90deg, ${INK} 0 1px, transparent 1px 34px)`,
  rings: `repeating-radial-gradient(circle at 50% 46%, transparent 0 30px, ${INK} 30px 32px)`,
};
// purane kaghaz jaisa daana
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3"/></filter><rect width="160" height="160" filter="url(#n)" opacity="0.55"/></svg>')}")`;

function ColorBackdrop({ kind }) {
  const still = useReducedMotion();
  const [light, dark, pattern] = VINTAGE[kind] || VINTAGE.building;
  return (
    <div className="absolute inset-0 overflow-hidden rounded-sm" style={{ background: `radial-gradient(circle at 50% 42%, ${light}, ${dark} 92%)` }}>
      <motion.div
        className={pattern === 'rays' ? 'absolute -inset-1/2' : 'absolute inset-0'}
        style={{ backgroundImage: PATTERNS[pattern] }}
        animate={still || pattern !== 'rays' ? undefined : { rotate: 360 }}
        transition={{ duration: 80, repeat: Infinity, ease: 'linear' }}
      />
      <div className="absolute inset-0 opacity-40 mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
      <div className="absolute inset-0 shadow-[inset_0_0_70px_rgba(30,15,5,0.65)]" />
      <div className="absolute inset-3 border border-[#f3e5bd]/50" />
      <div className="absolute inset-[18px] border border-[#f3e5bd]/20" />
    </div>
  );
}

// Frame ke peeche rang, aur us se bahar nikalta 3D model
function PopCard({ expo, kind, downX }) {
  const { theme } = useTheme();
  const [turns, setTurns] = useState(0);

  return (
    <div className="w-[82vw] shrink-0 px-6 py-16 sm:w-[46vw] lg:w-[30vw]">
      <div
        className="group relative aspect-[3/4] [perspective:1100px]"
        onPointerDown={(e) => { downX.current = e.clientX; }}
        onClick={(e) => { if (Math.abs(e.clientX - downX.current) < 6) setTurns((t) => t + 1); }}
      >
        <ColorBackdrop kind={kind} />
        <div className="pointer-events-none absolute -inset-x-6 -inset-y-12">
          <Model3D kind={kind} turns={turns} />
        </div>
      </div>
      <div className="flex justify-between gap-3 text-sm">
        <span className="line-clamp-2 font-bold uppercase">{expo.title}</span>
        <Link to={`/events/${expo.id}`} className={`shrink-0 ${theme.accentTextClass}`}>Explore →</Link>
      </div>
    </div>
  );
}

// Draggable infinite slider, images par parallax
function FeaturedSlider() {
  const { expos } = useAppState();
  const { theme } = useTheme();
  const wrap = useRef(null);
  const slider = useRef(null);
  const downX = useRef(0);
  const base = expos.slice(0, 8);
  const kinds = modelsFor(base);
  // infinite loop ke liye kam az kam 6 slides chahiye
  const slides = base.length ? Array.from({ length: Math.max(base.length, 6) }, (_, i) => base[i % base.length]) : [];

  useEffect(() => {
    if (!slides.length) return undefined;
    const core = new Slider(wrap.current, { infinite: true, snap: true });
    slider.current = core;
    const tick = () => {
      core.update();
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); core.destroy(); };
  }, [slides.length]);

  if (!slides.length) return null;
  const arrow = `rounded-full p-3 ${theme.primaryBtnClass}`;

  return (
    <section className="overflow-hidden py-24">
      <div className="mx-auto mb-10 flex max-w-6xl items-end justify-between px-6">
        <h2 className="text-4xl font-bold sm:text-6xl">Most-loved expos &amp; workshops.</h2>
        <div className="flex gap-3">
          <button type="button" aria-label="Previous" className={arrow} onClick={() => slider.current?.goToPrev()}><ArrowLeft className="h-4 w-4" /></button>
          <button type="button" aria-label="Next" className={arrow} onClick={() => slider.current?.goToNext()}><ArrowRight className="h-4 w-4" /></button>
        </div>
      </div>
      <div ref={wrap} className="flex cursor-grab touch-pan-y select-none active:cursor-grabbing">
        {slides.map((expo, i) => (
          <PopCard key={`${expo.id}-${i}`} expo={expo} kind={kinds[i % base.length]} downX={downX} />
        ))}
      </div>
      <p className="mt-6 text-center text-[10px] opacity-40">3D models: Khronos glTF Sample Assets (CC0 / CC BY 4.0: watch © Khronos, shoe © Shopify)</p>
    </section>
  );
}

export default function HomeMotion() {
  return (
    <>
      <FeaturedSlider />
      <ArcShowcase />
    </>
  );
}