import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Magnetic from '../motion/Magnetic';

const PORTRAIT = '(orientation: portrait)';

function useIsPortrait() {
  const [portrait, setPortrait] = useState(() => window.matchMedia(PORTRAIT).matches);
  useEffect(() => {
    const query = window.matchMedia(PORTRAIT);
    const update = () => setPortrait(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return portrait;
}

/** Phone / portrait tablet: video apne asli size mein poori dikhti hai, text neeche. */
function TallVenue() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '300px 0px' });

  return (
    <section ref={ref} className="relative bg-black px-5 py-16 sm:px-10">
      <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-[#F0C86E]">The Venue</p>
      <video
        src={inView ? '/videos/tour.mp4' : undefined}
        poster="/videos/tour-poster.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        className="aspect-[1024/496] w-full rounded-2xl object-contain"
      />
      <div className="mt-6 flex flex-col items-start gap-4">
        <h2 className="text-4xl font-bold leading-tight text-white sm:text-5xl">Step inside the venue.</h2>
        <p className="max-w-xl text-base text-white/75">
          Walk the atrium, the exhibition floor and the keynote auditorium before you ever book a flight.
        </p>
        <Link
          to="/tour"
          className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#F0C86E]"
        >
          Take the virtual tour <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

/** Scroll karne par chhota video frame poori screen tak phail jata hai. */
function WideVenue() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '500px 0px' });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  const width = useTransform(scrollYProgress, [0, 0.55], ['66%', '100%']);
  const height = useTransform(scrollYProgress, [0, 0.55], ['56vh', '100vh']);
  const radius = useTransform(scrollYProgress, [0, 0.55], [44, 0]);
  const zoom = useTransform(scrollYProgress, [0, 1], [1.3, 1]);
  const textOpacity = useTransform(scrollYProgress, [0.5, 0.72], [0, 1]);
  const textY = useTransform(scrollYProgress, [0.5, 0.72], [48, 0]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.18], [1, 0]);

  return (
    <section ref={ref} className="relative h-[270vh] bg-black">
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        <motion.p
          style={{ opacity: hintOpacity }}
          className="absolute top-[11vh] text-xs font-semibold uppercase tracking-[0.3em] text-[#F0C86E]"
        >
          The Venue
        </motion.p>

        <motion.div style={{ width, height, borderRadius: radius }} className="relative overflow-hidden">
          <motion.div style={{ scale: zoom }} className="absolute inset-0">
            <video
              src={inView ? '/videos/tour.mp4' : undefined}
              poster="/videos/tour-poster.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              className="h-full w-full object-cover"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />

          <motion.div
            style={{ opacity: textOpacity, y: textY }}
            className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-4 p-8 sm:p-16"
          >
            <h2 className="max-w-2xl text-4xl font-bold leading-tight text-white sm:text-6xl">
              Step inside the venue.
            </h2>
            <p className="max-w-xl text-base text-white/75 sm:text-lg">
              Walk the atrium, the exhibition floor and the keynote auditorium before you ever book a flight.
            </p>
            <Magnetic>
              <Link
                to="/tour"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#F0C86E]"
              >
                Take the virtual tour <ArrowRight className="h-4 w-4" />
              </Link>
            </Magnetic>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default function HomeVenue() {
  return useIsPortrait() ? <TallVenue /> : <WideVenue />;
}