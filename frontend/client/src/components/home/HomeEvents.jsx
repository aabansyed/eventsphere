import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import Img from '../common/Img';
import GsapHeading from '../motion/GsapHeading';
import HorizontalScroll from '../motion/HorizontalScroll';
import Magnetic from '../motion/Magnetic';
import TiltCard from '../motion/TiltCard';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';

export default function HomeEvents() {
  const { theme } = useTheme();
  const { expos } = useAppState();
  const list = expos.slice(0, 6);

  return (
    <HorizontalScroll>
      {/* Heading panel */}
      <div className="flex w-[min(86vw,440px)] shrink-0 flex-col justify-center gap-5 pr-6">
        <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.accentTextClass}`}>Events</span>
        <GsapHeading
          text="Where the industry meets."
          className="text-4xl font-bold leading-[1.1] text-white sm:text-5xl"
        />
        <p className={`text-base leading-relaxed ${theme.textMutedClass}`}>
          Flagship expos across industrial, medical, fintech and energy. Keep scrolling, or open any event for the
          full floor plan and schedule.
        </p>
        <div>
          <Magnetic>
            <Link
              to="/events"
              className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm ${theme.primaryBtnClass}`}
            >
              View all events <ArrowRight className="h-4 w-4" />
            </Link>
          </Magnetic>
        </div>
      </div>

      {list.map((expo) => (
        <TiltCard key={expo.id} max={6} className="shrink-0">
        <Link
          to={`/events/${expo.id}`}
          data-cursor="view"
          className="group relative block h-[64vh] min-h-[440px] w-[min(82vw,400px)] overflow-hidden rounded-3xl border border-white/10"
        >
          <Img
            src={expo.image}
            fallback="/images/expo-summit-hall.jpg"
            alt={expo.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />
          <div className="absolute inset-x-0 bottom-0 space-y-3 p-6">
            <span className={`text-xs font-medium ${theme.accentTextClass}`}>{expo.category}</span>
            <h3 className="text-2xl font-bold leading-snug text-white">{expo.title}</h3>
            <div className="space-y-1 text-xs text-zinc-300">
              <div className="flex items-center gap-2">
                <Calendar className={`h-3.5 w-3.5 ${theme.accentTextClass}`} /> {expo.date}
              </div>
              <div className="flex items-center gap-2">
                <MapPin className={`h-3.5 w-3.5 ${theme.accentTextClass}`} /> {expo.city}
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-white transition-all group-hover:gap-2">
              Explore <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
        </TiltCard>
      ))}

      <Link
        to="/events"
        className={`group flex h-[64vh] min-h-[440px] w-[min(70vw,320px)] shrink-0 flex-col items-center justify-center gap-4 rounded-3xl border text-center ${theme.cardClass}`}
      >
        <span className="text-2xl font-bold text-white">See every expo</span>
        <span className={`flex h-14 w-14 items-center justify-center rounded-full border transition-transform group-hover:translate-x-1 ${theme.iconBoxClass}`}>
          <ArrowRight className="h-6 w-6" />
        </span>
      </Link>
    </HorizontalScroll>
  );
}