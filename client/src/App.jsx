import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import IntroSplash from './components/IntroSplash';
import CustomCursor from './components/motion/CustomCursor';
import SpotlightEffect from './components/motion/SpotlightEffect';
import { AppStateProvider } from './context/AppStateContext';
import { FEATURES } from './config/featuresData';
import { ThemeProvider } from './context/ThemeContext';
import GetStartedPage from './pages/auth/GetStartedPage';
import SignInPage from './pages/auth/SignInPage';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import ExhibitorDashboard from './pages/dashboard/ExhibitorDashboard';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';
import EventDetailPage from './pages/public/EventDetailPage';
import EventsPage from './pages/public/EventsPage';
import ExhibitorsPage from './pages/public/ExhibitorsPage';
import FeatureDetailPage from './pages/public/FeatureDetailPage';
import FeaturesPage from './pages/public/FeaturesPage';
import HomePage from './pages/public/HomePage';
import NotFoundPage from './pages/public/NotFoundPage';
import TourPage from './pages/public/TourPage';

const WIPE_EASE = [0.76, 0, 0.24, 1];

// Browser tab ka title har page ke hisaab se
const PAGE_TITLES = {
  '/': 'EventSphere — Plan. Connect. Grow.',
  '/events': 'Events & Expos — EventSphere',
  '/exhibitors': 'Exhibitors — EventSphere',
  '/about': 'About — EventSphere',
  '/features': 'Features — EventSphere',
  '/contact': 'Contact — EventSphere',
  '/tour': 'Virtual Venue Tour — EventSphere',
  '/signin': 'Sign In — EventSphere',
  '/get-started': 'Get Started — EventSphere',
  '/dashboard/exhibitor': 'Exhibitor Hub — EventSphere',
  '/dashboard/admin': 'Organizer Portal — EventSphere',
};

function titleFor(pathname) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith('/events/')) return 'Event Details — EventSphere';
  if (pathname.startsWith('/features/')) {
    const f = FEATURES.find((x) => pathname === `/features/${x.slug}`);
    return f ? `${f.title} — EventSphere` : 'Features — EventSphere';
  }
  return 'Page not found — EventSphere';
}

/**
 * Pardey wali transition: purana page jaane se pehle neeche se ek pardah uthta hai aur screen dhak leta hai,
 * naya page lagte hi wohi pardah upar chala jata hai aur naya page khulta hai.
 */
function PageCurtain() {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[10000] flex flex-col items-center justify-center gap-5 border-t-2 border-[#D4AF37] bg-[#070709]"
      initial={{ y: '0%' }}
      animate={{ y: '-100%', transition: { duration: 0.8, delay: 0.25, ease: WIPE_EASE } }}
      exit={{ y: ['100%', '0%'], transition: { duration: 0.55, ease: WIPE_EASE } }}
    >
      <span className="font-display text-4xl text-[#F5E6C8] sm:text-5xl">
        Event<span className="italic text-[#D4AF37]">Sphere</span>
      </span>
      <span className="h-px w-16 bg-[#D4AF37]/60" />
    </motion.div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  // Tab ka title + jab user doosre tab par ho
  useEffect(() => {
    const title = titleFor(location.pathname);
    document.title = title;
    const onVisibility = () => {
      document.title = document.hidden ? 'Come back to EventSphere ✦' : title;
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [location.pathname]);

  return (
    <AnimatePresence
      mode="wait"
      initial={false}
      onExitComplete={() => window.scrollTo({ top: 0, behavior: 'instant' })}
    >
      <div key={location.pathname}>
        <PageCurtain />
        <Routes location={location}>
          {/* Public Attendee Website */}
          <Route path="/" element={<HomePage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />
          <Route path="/exhibitors" element={<ExhibitorsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/features/:slug" element={<FeatureDetailPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/tour" element={<TourPage />} />

          {/* Dedicated Authentication & Onboarding Pages */}
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/get-started" element={<GetStartedPage />} />

          {/* Role Dashboards */}
          <Route path="/dashboard/exhibitor" element={<ExhibitorDashboard />} />
          <Route path="/dashboard/admin" element={<AdminDashboard />} />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </AnimatePresence>
  );
}

export default function App() {
  // Intro video sirf home page (/) par dikhao
  const [introDone, setIntroDone] = useState(() => window.location.pathname !== '/');

  if (!introDone) {
    return <IntroSplash onFinish={() => setIntroDone(true)} />;
  }

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AppStateProvider>
          <BrowserRouter>
            <SpotlightEffect />
            <CustomCursor />
            <AnimatedRoutes />
          </BrowserRouter>
        </AppStateProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}