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

// [base rang, pehla dhabba, doosra dhabba]
const BACKDROPS = [
  ['#c46a00', '#d9b400', '#b23a00'],
  ['#c9a400', '#b0006d', '#e07000'],
  ['#93b4b8', '#007f8c', '#050a3a'],
  ['#3b2a8c', '#c0267e', '#1fb5a5'],
];

const SHAPES = [0, 1, 2, 3, 4, 5];
const loop = (seconds, delay = 0) => ({ duration: seconds, delay, repeat: Infinity, ease: 'easeInOut' });

// har card ke peeche alag floating animation
function floatProps(style, i) {
  const at = { left: `${(i * 37) % 80}%`, top: `${(i * 53) % 80}%` };
  const size = 50 + ((i * 29) % 70);
  if (style === 0) { // bubbles upar udte hain
    return { style: { left: at.left, top: '100%', width: size, height: size, borderRadius: '50%' }, animate: { y: [0, -520], x: [0, i % 2 ? 40 : -40, 0] }, transition: { ...loop(6 + i, i * 0.8), ease: 'linear' } };
  }
  if (style === 1) { // rings phailte hain
    return { style: { left: '50%', top: '50%', x: '-50%', y: '-50%', width: 120, height: 120, borderRadius: '50%', border: '10px solid', background: 'none' }, animate: { scale: [0.2, 4], opacity: [1, 0] }, transition: { ...loop(4.8, i * 0.8), ease: 'easeOut' } };
  }
  if (style === 2) { // tircha girti lines
    return { style: { left: at.left, top: '-30%', width: 14, height: size * 1.6, borderRadius: 99, rotate: 30 }, animate: { y: [0, 600], x: [0, -300] }, transition: { ...loop(3 + (i % 3), i * 0.5), ease: 'linear' } };
  }
  // ghoomte chokor
  return { style: { ...at, width: size, height: size, borderRadius: 14 }, animate: { rotate: [0, 180, 360], y: [0, -60, 0], scale: [1, 0.5, 1] }, transition: loop(5 + i) };
}

function ColorBackdrop({ colors: [base, one, two], style }) {
  const still = useReducedMotion();
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: base }}>
      <motion.div
        className="absolute -inset-1/2"
        style={{ background: `radial-gradient(circle at 30% 35%, ${one}, transparent 35%), radial-gradient(circle at 70% 70%, ${two}, transparent 35%)` }}
        animate={still ? undefined : { rotate: 360 }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
      />
      {!still && SHAPES.map((i) => {
        const { style: shape, ...motionProps } = floatProps(style, i);
        const color = i % 2 ? one : two;
        return <motion.span key={i} className="absolute opacity-60" style={{ background: color, borderColor: color, ...shape }} {...motionProps} />;
      })}
    </div>
  );
}

// Frame ke peeche rang, aur us se bahar nikalta 3D model
function PopCard({ expo, kind, index, downX }) {
  const { theme } = useTheme();
  const [turns, setTurns] = useState(0);

  return (
    <div className="w-[82vw] shrink-0 px-6 py-16 sm:w-[46vw] lg:w-[30vw]">
      <div
        className="group relative aspect-[3/4] [perspective:1100px]"
        onPointerDown={(e) => { downX.current = e.clientX; }}
        onClick={(e) => { if (Math.abs(e.clientX - downX.current) < 6) setTurns((t) => t + 1); }}
      >
        <ColorBackdrop colors={BACKDROPS[index % BACKDROPS.length]} style={index % 4} />
        <div className="pointer-events-none absolute -inset-x-6 -inset-y-12">
          <Model3D kind={kind} turns={turns} />
        </div>
      </div>
      <div className="flex justify-between gap-3 text-sm">
        <span className="truncate font-bold uppercase">{expo.title}</span>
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
        <h2 className="text-4xl font-bold sm:text-6xl">Drag. Discover.</h2>
        <div className="flex gap-3">
          <button type="button" aria-label="Previous" className={arrow} onClick={() => slider.current?.goToPrev()}><ArrowLeft className="h-4 w-4" /></button>
          <button type="button" aria-label="Next" className={arrow} onClick={() => slider.current?.goToNext()}><ArrowRight className="h-4 w-4" /></button>
        </div>
      </div>
      <div ref={wrap} className="flex cursor-grab touch-pan-y select-none active:cursor-grabbing">
        {slides.map((expo, i) => (
          <PopCard key={`${expo.id}-${i}`} expo={expo} kind={kinds[i % base.length]} index={i} downX={downX} />
        ))}
      </div>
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