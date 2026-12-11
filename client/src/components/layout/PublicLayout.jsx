import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Bell, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import EventSphereLogo from '../common/EventSphereLogo';
import { ThemeIconButton, ThemeSwitcherBar } from '../common/ThemeToggle';
import ScrollProgress from '../motion/ScrollProgress';
import SmoothScroll from '../motion/SmoothScroll';
const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Events', to: '/events' },
  { label: 'Exhibitors', to: '/exhibitors' },
  { label: 'About', to: '/about' },
  { label: 'Features', to: '/features' },
  { label: 'Contact', to: '/contact' },
];

export default function PublicLayout({ children, overlayHeader = false }) {
  const { theme, themeId } = useTheme();
  const { user, signOut, notifications, markAllNotificationsRead } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
    const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 180);
    setScrolled(y > 24);
  });
  const location = useLocation();
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => n.unread).length;
  const isLuxe = themeId === 'midnightLuxe';

  const dashboardRoute =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'exhibitor'
      ? '/dashboard/exhibitor'
      : null;

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${theme.bgClass} ${theme.textMainClass}`}
    >
            <ScrollProgress />
                  <SmoothScroll />
      {/* Top Navbar */}
          <motion.header
        animate={{ y: hidden ? '-100%' : '0%' }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`${
          overlayHeader
            ? `fixed top-0 inset-x-0 z-30 transition-colors duration-300 ${
                scrolled
                  ? `border-b backdrop-blur-xl ${
                      isLuxe ? 'bg-[#0d0d0d]/85 border-white/10' : 'bg-[#0B1220]/85 border-[#477BFF]/20'
                    }`
                  : 'bg-transparent border-b border-transparent'
              }`
            : `sticky top-0 z-30 border-b backdrop-blur-xl ${
                isLuxe
                  ? 'bg-[#171717]/90 border-white/10'
                  : 'bg-[#0B1220]/90 border-[#477BFF]/20'
              }`
        }`}
      >
        <div className="max-w-[1380px] mx-auto px-6 lg:px-12 h-[82px] flex items-center justify-between gap-4">

          <EventSphereLogo />
          {/* Center Nav Links */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
             
<NavLink
  key={item.to}
  to={item.to}
  end={item.to === '/'}
  className={({ isActive }) =>
    `relative py-1.5 text-[14.5px] font-medium transition-colors ${
      isActive ? 'text-white' : 'text-[#B8BCC6] hover:text-white'
    }`
  }
>
  {({ isActive }) => (
    <>
      <span>{item.label}</span>
      {isActive && (
        <motion.span
          layoutId="nav-underline"
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full ${theme.navUnderlineClass}`}
        />
      )}
    </>
  )}
</NavLink>

            ))}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  markAllNotificationsRead();
                }}
                aria-label="Notifications and Reminders"
                className="relative w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] flex items-center justify-center text-white/85 transition cursor-pointer"
              >
                <Bell className="w-[16px] h-[16px]" />
                {unreadCount > 0 && (
                  <span
                    className={`absolute top-2 right-2 w-2 h-2 rounded-full ${
                      isLuxe ? 'bg-[#D4AF37]' : 'bg-[#42D6C5]'
                    }`}
                  />
                )}
              </button>

              {notifOpen && (
                <div
                  className={`absolute right-0 mt-2 w-80 rounded-2xl border p-4 shadow-2xl z-50 backdrop-blur-xl ${
                    isLuxe
                      ? 'bg-[#1D1D1D]/95 border-[#D4AF37]/30'
                      : 'bg-[#18263B]/95 border-[#477BFF]/35'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-white">
                      Reminders & Updates
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
<div data-lenis-prevent className="space-y-2.5 max-h-64 overflow-y-auto">
                    {notifications.slice(0, 4).map((n) => (
                      <div
                        key={n.id}
                        className="p-2.5 rounded-xl bg-black/25 border border-white/10 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2 font-semibold text-white">
                          <span>{n.title}</span>
                          <span className="text-[10px] text-zinc-400">{n.time}</span>
                        </div>
                        <p className="text-zinc-300 mt-1 leading-relaxed">{n.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Switcher Button (Sun/Moon matching screenshot) */}
            <ThemeIconButton />

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                {dashboardRoute && (
                  <Link
                    to={dashboardRoute}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-medium transition ${theme.secondaryBtnClass}`}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>{user.role === 'admin' ? 'Admin Portal' : 'Exhibitor Hub'}</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    if (location.pathname.startsWith('/dashboard')) navigate('/');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] text-white cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{user.name.split(' ')[0]}</span>
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/signin"
                  className="hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-full text-[13.5px] font-medium text-white bg-white/[0.04] border border-white/20 hover:bg-white/[0.1] transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/get-started"
                  className={`hidden sm:inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-[13.5px] transition-all duration-300 ${theme.primaryBtnClass}`}
                >
                  <span>Get Started →</span>
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle mobile menu"
              className="lg:hidden w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] flex items-center justify-center text-white cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            className={`lg:hidden mx-4 mb-4 p-4 rounded-2xl border backdrop-blur-xl space-y-2 ${
              isLuxe
                ? 'bg-[#1D1D1D]/95 border-[#D4AF37]/25'
                : 'bg-[#18263B]/95 border-[#477BFF]/30'
            }`}
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2 rounded-xl text-sm font-medium ${
                  location.pathname === item.to
                    ? 'bg-white/10 text-white'
                    : 'text-zinc-300 hover:bg-white/5'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2 flex gap-2">
              <Link
                to="/signin"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full text-sm border border-white/20 text-white"
              >
                Sign In
              </Link>
              <Link
                to="/get-started"
                onClick={() => setMobileOpen(false)}
                className={`flex-1 text-center py-2.5 rounded-full text-sm ${theme.primaryBtnClass}`}
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
</motion.header>
      {/* Page Body */}
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="flex-1"
      >
        {children}
      </motion.main>
      {/* Persistent Bottom-Right Theme Switcher Pill */}
      <div className="fixed bottom-5 right-5 z-40">
        <ThemeSwitcherBar />
      </div>

      {/* Professional International Exhibition Footer */}
      <footer
        className={`border-t py-14 px-6 lg:px-12 ${
          isLuxe ? 'bg-[#121212] border-[#D4AF37]/15' : 'bg-[#080E1A] border-[#477BFF]/20'
        }`}
      >
        <div className="max-w-[1380px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="lg:col-span-4 space-y-4">
            <EventSphereLogo />
            <p className={`text-sm leading-relaxed max-w-sm ${theme.textMutedClass}`}>
              EventSphere Management powers international trade shows, expo pavilions, exhibitor
              floor allocation, and delegate schedules from a single unified platform.
            </p>
            <div className="text-xs text-zinc-400">
              Active Visual Theme:{' '}
              <span className={`font-semibold ${theme.accentTextClass}`}>{theme.name}</span>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-white">
              Attendee Portal
            </h4>
            <ul className={`space-y-2 text-sm ${theme.textMutedClass}`}>
              <li><Link to="/events" className="hover:text-white transition">Explore Expos</Link></li>
              <li><Link to="/exhibitors" className="hover:text-white transition">Exhibitor Directory</Link></li>
              <li><Link to="/events#floor-plan" className="hover:text-white transition">Floor Plans</Link></li>
              <li><Link to="/events#schedule" className="hover:text-white transition">Schedule & Workshops</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-white">
              Exhibitors & Organizers
            </h4>
            <ul className={`space-y-2 text-sm ${theme.textMutedClass}`}>
              <li><Link to="/dashboard/exhibitor" className="hover:text-white transition">Exhibitor Dashboard</Link></li>
              <li><Link to="/dashboard/admin" className="hover:text-white transition">Admin / Organizer Portal</Link></li>
              <li><Link to="/get-started" className="hover:text-white transition">Apply for Booth Space</Link></li>
              <li><Link to="/features" className="hover:text-white transition">Platform Capabilities</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-white">
              Company & Support
            </h4>
            <ul className={`space-y-2 text-sm ${theme.textMutedClass}`}>
              <li><Link to="/about" className="hover:text-white transition">About EventSphere</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Contact & Feedback</Link></li>
              <li><Link to="/signin" className="hover:text-white transition">Role Sign In</Link></li>
              <li className="text-xs text-zinc-500 pt-1">MERN Frontend Module • API-Ready</li>
            </ul>
          </div>
        </div>

        <div className="max-w-[1380px] mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <span>© 2026 EventSphere Management. International Exhibition & Trade Show Systems.</span>
          <span>50+ Countries • 500+ Expos Hosted • 250K+ Verified Delegates</span>
        </div>
      </footer>
    </div>
  );
}
