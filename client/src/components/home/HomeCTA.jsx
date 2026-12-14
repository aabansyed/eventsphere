import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { HOME_IMAGES } from '../../config/homeImages';
import { useTheme } from '../../context/ThemeContext';
import Img from '../common/Img';
import Magnetic from '../motion/Magnetic';
import Parallax from '../motion/Parallax';
import Reveal from '../motion/Reveal';
import ScrollWords from '../motion/ScrollWords';
import HomeFAQ from './HomeFAQ';
import HomePricing from './HomePricing';
import HomeTestimonials from './HomeTestimonials';

/** Home ka aakhri hissa: booth packages, testimonials, FAQ, phir bara call-to-action. */
export default function HomeCTA() {
  const { theme } = useTheme();
  return (
    <>
      <HomePricing />
      <HomeTestimonials />
      <HomeFAQ />

      <section className="relative overflow-hidden border-t border-white/10">
        <Parallax className="absolute inset-0" speed={0.1}>
          <Img image={HOME_IMAGES.cta} alt="" className="h-full w-full object-cover" />
        </Parallax>
        <div className="absolute inset-0 bg-black/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/60" />

        <div className="relative mx-auto flex max-w-[1100px] flex-col items-center gap-10 px-6 py-40 text-center">
          <ScrollWords
            text="Ready to make your next expo unforgettable?"
            className="text-4xl font-bold leading-[1.1] text-white sm:text-6xl lg:text-7xl"
          />
          <Reveal delay={0.1}>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Magnetic>
                <Link
                  to="/get-started"
                  className={`inline-flex items-center gap-2 rounded-full px-8 py-4 text-base ${theme.primaryBtnClass}`}
                >
                  Get started <ArrowRight className="h-4 w-4" />
                </Link>
              </Magnetic>
              <Magnetic>
                <Link
                  to="/events"
                  className={`inline-flex items-center gap-2 rounded-full px-8 py-4 text-base backdrop-blur-md ${theme.secondaryBtnClass}`}
                >
                  Explore expos
                </Link>
              </Magnetic>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}