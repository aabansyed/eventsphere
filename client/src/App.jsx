import { MotionConfig } from 'framer-motion';
import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import IntroSplash from './components/IntroSplash';
import { AppStateProvider } from './context/AppStateContext';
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
import FeaturesPage from './pages/public/FeaturesPage';
import HomePage from './pages/public/HomePage';
import TourPage from './pages/public/TourPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);
  return null;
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
          <ScrollToTop />
          <Routes>
            {/* Public Attendee Website */}
            <Route path="/" element={<HomePage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/exhibitors" element={<ExhibitorsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/tour" element={<TourPage />} />

            {/* Dedicated Authentication & Onboarding Pages */}
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/get-started" element={<GetStartedPage />} />

            {/* Role Dashboards */}
            <Route path="/dashboard/exhibitor" element={<ExhibitorDashboard />} />
            <Route path="/dashboard/admin" element={<AdminDashboard />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppStateProvider>
    </ThemeProvider>
          </MotionConfig>
  );
}