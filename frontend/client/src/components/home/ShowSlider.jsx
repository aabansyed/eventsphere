import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Images: public/images/banners/banner-1.jpg ... banner-4.jpg (1600x900)
const SLIDES = [
  { src: '/images/banners/banner-1.jpg', alt: 'EventSphere: Your perfect events partner' },
  { src: '/images/banners/banner-2.jpg', alt: 'Your ultimate event management partner' },
  { src: '/images/banners/banner-3.jpg', alt: 'EventSphere: Plan, organize, connect' },
  { src: '/images/banners/banner-4.jpg', alt: 'Events beyond expectations' },
];
const STRIPS = 7;
const SECONDS = 6;

export default function ShowSlider() {
  const [[index, dir], setSlide] = useState([0, 1]);
  const [previous, setPrevious] = useState(0);
  const [hover, setHover] = useState(false);
  const ref = useRef(null);
  const startX = useRef(null);
  const swiped = useRef(false);
  const visible = useInView(ref, { amount: 0.4 });
  const still = useReducedMotion();
  const navigate = useNavigate();
  const playing = visible && !hover && !still;

  const go = (next, direction) => {
    setPrevious(index);
    setSlide([(next + SLIDES.length) % SLIDES.length, direction]);
  };

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => go(index + 1, 1), SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [index, playing]);

  const arrow = 'absolute top-1/2 z-20 hidden -translate-y-1/2 sm:block rounded-full border border-[#d4af37]/60 bg-black/45 p-1.5 text-white backdrop-blur sm:p-3';

  return (
    <section aria-label="EventSphere highlights" className="bg-[#070d24]">
      <div
        ref={ref}
        className="relative aspect-video w-full cursor-pointer touch-pan-y select-none overflow-hidden"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onPointerDown={(e) => { startX.current = e.clientX; swiped.current = false; }}
        onPointerUp={(e) => {
          const moved = e.clientX - (startX.current ?? e.clientX);
          if (Math.abs(moved) > 40) {
            swiped.current = true;
            go(index + (moved < 0 ? 1 : -1), moved < 0 ? 1 : -1);
          }
        }}
        onClick={() => { if (!swiped.current) navigate('/events'); }}
      >
        <img src={SLIDES[previous].src} alt="" draggable="false" className="absolute inset-0 h-full w-full object-cover" />

        {/* halka zoom aur slide number */}
        <span className="pointer-events-none absolute right-3 top-3 z-20 rounded-full bg-black/50 px-3 py-1 text-[10px] tracking-widest text-white backdrop-blur sm:text-xs">
          0{index + 1} / 0{SLIDES.length}
        </span>

        {/* naya slide sunehri pattiyon mein khulta hai */}
        <AnimatePresence initial={false}>
          <motion.div key={index} role="img" aria-label={SLIDES[index].alt} className="absolute inset-0 flex" initial="in" animate="show" style={{ transformOrigin: '35% 50%' }} variants={{ in: { scale: 1 }, show: { scale: still ? 1 : 1.035, transition: { duration: SECONDS, ease: 'linear' } } }} exit={{ opacity: 1, transition: { duration: 1.2 } }}>
            {Array.from({ length: STRIPS }, (_, i) => {
              const order = dir > 0 ? i : STRIPS - 1 - i;
              return (
                <motion.div
                  key={i}
                  className="relative h-full flex-1 overflow-hidden"
                  style={{ marginRight: -1 }}
                  variants={{
                    in: { y: i % 2 ? '-101%' : '101%' },
                    show: { y: 0, transition: { duration: still ? 0 : 0.8, delay: still ? 0 : order * 0.07, ease: [0.76, 0, 0.24, 1] } },
                  }}
                >
                  <div
                    className="absolute top-0 h-full"
                    style={{
                      width: `${STRIPS * 100}%`,
                      left: `${-i * 100}%`,
                      background: `url(${SLIDES[index].src}) center / cover`,
                    }}
                  />
                  <motion.span className="absolute inset-y-0 left-0 w-px bg-[#f5d78a]" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 1.1, duration: 0.4 }} />
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {[[-1, ChevronLeft, 'left-2 sm:left-4', 'Previous'], [1, ChevronRight, 'right-2 sm:right-4', 'Next']].map(([step, Icon, place, label]) => (
          <div
            key={label}
            role="button"
            tabIndex={0}
            aria-label={label}
            className={`${arrow} ${place}`}
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); go(index + step, step); }}
            onKeyDown={(e) => { if (e.key === 'Enter') go(index + step, step); }}
          >
            <Icon className="h-4 w-4 sm:h-6 sm:w-6" />
          </div>
        ))}
      </div>

      {/* progress lines: mobile par bhi image ke neeche, text nahi chupta */}
      <div className="flex justify-center gap-2 py-3">
        {SLIDES.map((slide, i) => (
          <div key={slide.src} role="button" tabIndex={0} aria-label={`Slide ${i + 1}`} onClick={() => go(i, i > index ? 1 : -1)} onKeyDown={(e) => { if (e.key === 'Enter') go(i, 1); }} className="h-1.5 w-12 cursor-pointer overflow-hidden rounded-full bg-white/20 sm:w-20">
            {i === index && (
              <motion.div key={`${index}-${playing}`} className="h-full origin-left bg-[#d4af37]" initial={{ scaleX: playing ? 0 : 1 }} animate={{ scaleX: 1 }} transition={{ duration: playing ? SECONDS : 0, ease: 'linear' }} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}