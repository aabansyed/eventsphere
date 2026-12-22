import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import PublicLayout from '../../components/layout/PublicLayout';
import { SKETCHFAB_URL, TOUR_POSTER, TOUR_STOPS, TOUR_VIDEO } from '../../config/tourStops';

const last = TOUR_STOPS.length - 1;

// Scroll progress (0 se last) ko video ke second mein badlo, stop ke times ke darmiyan
function progressToTime(p, duration) {
  const i = Math.min(Math.floor(p), last - 1);
  const t = p - i;
  const from = TOUR_STOPS[i].time;
  const to = Math.min(TOUR_STOPS[i + 1].time, duration - 0.05);
  return from + (to - from) * t;
}

export default function TourPage() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const progressRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);

  // 1. Video poori memory mein load karo, taake scroll par aage-peeche jana tez ho
  useEffect(() => {
    let url;
    let cancelled = false;
    fetch(TOUR_VIDEO)
      .then((r) => r.blob())
      .then((blob) => {
        if (cancelled || !videoRef.current) return;
        url = URL.createObjectURL(blob);
        videoRef.current.src = url;
      })
      .catch(() => {
        if (videoRef.current) videoRef.current.src = TOUR_VIDEO;
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  const onVideoReady = () => {
    const v = videoRef.current;
    // Kuch mobile browsers frame tab dikhate hain jab video ek dafa play ho
    v.play()
      .then(() => v.pause())
      .catch(() => {});
    setLoaded(true);
  };

  // 2. Scroll se progress nikalo
  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      const ratio = Math.min(Math.max(-rect.top / scrollable, 0), 1);
      progressRef.current = ratio * last;
      setActiveIndex(Math.round(ratio * last));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // 3. Har frame par video ko scroll wale second ki taraf smoothly le jao
  useEffect(() => {
    if (!loaded) return;
    let raf;
    const tick = () => {
      const v = videoRef.current;
      if (v && v.duration) {
        const target = progressToTime(progressRef.current, v.duration);
        const diff = target - v.currentTime;
        if (Math.abs(diff) > 0.01 && !v.seeking) {
          v.currentTime += diff * 0.2;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [loaded]);

  // Dot click -> us stop tak scroll
  const goTo = useCallback((i) => {
    const el = sectionRef.current;
    if (!el) return;
    const scrollable = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + (i / last) * scrollable, behavior: 'smooth' });
  }, []);

  const stop = TOUR_STOPS[activeIndex];

  return (
    <PublicLayout>
      {/* Har stop ke liye ek screen jitna scroll */}
      <section ref={sectionRef} style={{ height: `${TOUR_STOPS.length * 100}vh` }} className="relative">
        <div className="sticky top-0 h-screen h-[100dvh] w-full overflow-hidden bg-[#070709]">
          {/* Portrait screens: video poori dikhti hai, peeche usi ka dhundla rang */}
          <img
            src={TOUR_POSTER}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 hidden h-full w-full scale-110 object-cover opacity-35 blur-2xl portrait:block"
          />
          <video
            ref={videoRef}
            poster={TOUR_POSTER}
            muted
            playsInline
            preload="auto"
            onLoadedData={onVideoReady}
            className="absolute inset-0 h-full w-full object-cover portrait:bottom-auto portrait:top-[14%] portrait:h-auto portrait:aspect-[1024/496]"
          />

          {/* Loading */}
          {!loaded && (
            <div className="absolute inset-0 flex items-end justify-center pb-10">
              <span className="rounded-full bg-black/60 px-4 py-2 text-xs text-[#F5E6C8]/80 backdrop-blur">
                Loading the tour…
              </span>
            </div>
          )}

          {/* Gradients taake text saaf parha jaye */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-black/85 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/50 to-transparent" />

          {/* Har stop ka text */}
          <div className="pointer-events-none absolute bottom-16 left-6 right-6 max-w-md sm:left-12 sm:right-auto landscape:lg:bottom-28 portrait:bottom-auto portrait:top-[calc(14%+48.5vw+3.25rem)] landscape:max-lg:bottom-auto landscape:max-lg:top-[36%]">
            <AnimatePresence mode="wait">
              <motion.div
                key={stop.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.5 }}
              >
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#F0C86E]">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(TOUR_STOPS.length).padStart(2, '0')}
                </p>
                <h2 className="mb-3 text-3xl font-bold text-white sm:text-5xl landscape:max-lg:mb-1 landscape:max-lg:text-2xl">{stop.title}</h2>
                <p className="text-base leading-relaxed text-[#F5E6C8]/80 sm:text-lg landscape:max-lg:text-sm">{stop.text}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right side ke dots */}
          <nav className="absolute right-6 top-1/2 flex -translate-y-1/2 flex-col gap-4 sm:right-10 portrait:right-auto portrait:left-6 portrait:top-[calc(14%+48.5vw+0.75rem)] portrait:translate-y-0 portrait:flex-row portrait:gap-2 sm:portrait:left-12">
            {TOUR_STOPS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={s.label}
                aria-current={i === activeIndex ? 'step' : undefined}
                className="group flex cursor-pointer items-center justify-end gap-3 py-1 portrait:py-3"
              >
                <span className="text-xs text-[#F5E6C8] opacity-0 transition group-hover:opacity-100 portrait:hidden">
                  {s.label}
                </span>
                <span
                  className={`block w-[2px] rounded-full transition-all duration-300 ${
                    i === activeIndex
                      ? 'h-8 bg-[#F0C86E] portrait:h-[3px] portrait:w-8'
                      : 'h-4 bg-white/30 group-hover:bg-white/60 portrait:h-[3px] portrait:w-4'
                  }`}
                />
              </button>
            ))}
          </nav>

          {/* Optional: jo khud ghumana chahe */}
          <a
            href={SKETCHFAB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute right-6 top-28 text-xs text-white/60 underline-offset-4 hover:text-white hover:underline sm:right-10 portrait:top-[calc(14%-2rem)]"
          >
            Explore in 3D ↗
          </a>

          {/* Pehle stop par scroll ka ishara */}
          {activeIndex === 0 && loaded && (
            <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 text-xs tracking-widest text-white/60 motion-safe:animate-bounce">
              SCROLL ↓
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}