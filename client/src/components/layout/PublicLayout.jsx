import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { LayoutDashboard, LogOut, Menu, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import EventSphereLogo from '../common/EventSphereLogo';
import BookmarksMenu from './BookmarksMenu';
import ScrollFx from '../motion/ScrollFx';
import Footer from './Footer';
import NotificationCenter from './NotificationCenter';
import ProfileMenu from './ProfileMenu';
import SearchPalette from './SearchPalette';
import SlantedNav from './SlantedNav';
import { ThemeIconButton } from '../common/ThemeToggle';
import ScrollProgress from '../motion/ScrollProgress';
import AmbientField from '../three/AmbientField';
import '../portal/fx3d.css';
import SmoothScroll from '../motion/SmoothScroll';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Events', to: '/events' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

// Navbar ka style: 'slanted' (tirchhe tabs) ya 'classic' (pehle wala underline). Bas ye ek lafz badlein.
const NAV_STYLE = 'slanted';

export default function PublicLayout({ children, overlayHeader = false, hideFooter = false }) {
  const { theme, themeId } = useTheme();
  const { user, signOut } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 180);
    setScrolled(y > 24);
  });
  const location = useLocation();
  const navigate = useNavigate();

  // Ctrl / Cmd + K se search kholo
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isLuxe = themeId === 'midnightLuxe';

  const dashboardRoute =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'exhibitor'
      ? '/dashboard/exhibitor'
      : null;

  return (
    <div
      className={`public-site ${isLuxe ? '' : 'spot-noir'} min-h-screen flex flex-col transition-colors duration-300 ${theme.bgClass} ${theme.textMainClass}`}
    >
      <ScrollProgress />
      <SmoothScroll />
      <AmbientField />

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
        <div className="max-w-[1380px] mx-auto px-3 max-[359px]:px-2 sm:px-6 lg:px-12 h-[82px] flex items-center justify-between gap-2 max-[359px]:gap-1 sm:gap-4">
          <EventSphereLogo />

          {/* Center Nav Links */}
          {NAV_STYLE === 'slanted' && <SlantedNav items={NAV_ITEMS} />}
          <nav
            className={`${NAV_STYLE === 'slanted' ? 'hidden lg:flex xl:hidden' : 'hidden lg:flex'} items-center gap-8`}
            aria-label="Primary Navigation"
          >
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
          <div className="flex items-center gap-1.5 max-[359px]:gap-1 sm:gap-3">
            {/* Search */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search (Ctrl K)"
              title="Search (Ctrl K)"
              className="flex h-10 w-10 shrink-0 max-sm:hidden cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/85 transition hover:bg-white/[0.09]"
            >
              <Search className="h-[16px] w-[16px]" />
            </button>

            {/* Notifications */}
            <NotificationCenter />

            {/* Bookmarked events */}
            <BookmarksMenu />

            <div className="hidden sm:block">
              <ThemeIconButton />
            </div>

            {user ? (
              <ProfileMenu />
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
              className="lg:hidden w-9 h-9 shrink-0 sm:w-10 sm:h-10 rounded-full border border-white/15 bg-white/[0.04] flex items-center justify-center text-white cursor-pointer"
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
            {/* Phone par Search aur Theme yahan */}
            <div className="flex sm:hidden items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setSearchOpen(true);
                }}
                className="flex flex-1 items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                <Search className="h-4 w-4" /> Search
              </button>
              <ThemeIconButton />
            </div>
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
            {!user && (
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
            )}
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
<div data-fx>{children}</div>
<ScrollFx />
      </motion.main>

      {!hideFooter && <Footer />}

      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}