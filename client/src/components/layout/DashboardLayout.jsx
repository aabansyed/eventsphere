import {
  ArrowLeft,
  Bell,
  ChevronDown,
  Crown,
  LogOut,
  Menu,
  Radio,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import EventSphereLogo from '../common/EventSphereLogo';
import { ThemeIconButton } from '../common/ThemeToggle';
import PortalIntro from '../portal/PortalIntro';

export default function DashboardLayout({
  roleTitle,
  defaultDisplayName = 'Ravi Shankar',
  defaultRoleSubtitle = 'Event Organiser',
  navItems,
  bottomNavItems = [],
  activeTab,
  onSelectTab,
  searchQuery = '',
  onSearchChange,
  liveFeedEnabled,
  onToggleLiveFeed,
  children,
}) {
  const { theme, themeId } = useTheme();
  const { user, signOut, notifications, markAllNotificationsRead } = useAppState();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const rootRef = useRef(null);

  const isLuxe = themeId === 'midnightLuxe';
  const unreadCount = notifications.filter((n) => n.unread).length;
  const displayName = user?.name || defaultDisplayName;

  // Pointer-follow spotlight on every .portal-card
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const move = (e) => {
      const el = e.target.closest?.('.portal-card');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--px', `${e.clientX - r.left}px`);
      el.style.setProperty('--py', `${e.clientY - r.top}px`);
    };
    root.addEventListener('pointermove', move, { passive: true });
    return () => root.removeEventListener('pointermove', move);
  }, []);

  return (
    <div
      ref={rootRef}
      data-portal-theme={themeId}
      className={`portal-root min-h-screen flex transition-colors duration-300 ${theme.bgClass} ${theme.textMainClass}`}
    >
      <PortalIntro />
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar matching Screenshot Architecture */}
      <aside
        className={`fixed lg:sticky lg:top-0 lg:h-screen inset-y-0 left-0 z-50 w-[252px] shrink-0 border-r flex flex-col justify-between transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${
          isLuxe
            ? 'bg-[#121212] border-[#D4AF37]/15'
            : 'bg-[#081020] border-[#477BFF]/20'
        }`}
      >
        <div className="p-4 flex-1 overflow-y-auto">
          {/* Top Theme Pill above Logo (matching screenshot) */}
          <div className="flex items-center justify-between mb-3">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                isLuxe
                  ? 'bg-[#1D1912] border-[#D4AF37]/30 text-[#F5E6C8]'
                  : 'bg-[#11203A] border-[#477BFF]/35 text-[#F0F4FF]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isLuxe ? 'bg-[#D4AF37]' : 'bg-[#42D6C5]'
                }`}
              />
              <span>{theme.name}</span>
            </span>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Brand Logo */}
          <div className="pb-5 mb-4 border-b border-white/10">
            <EventSphereLogo />
          </div>

          {/* Sidebar Nav Links with Horizontal Gradient Active Highlight */}
          <nav className="space-y-1" aria-label="Portal Navigation">
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const showGroup = item.group && item.group !== navItems[idx - 1]?.group;
              return (
                <Fragment key={item.id}>
                {showGroup && (
                  <div className="portal-label px-3.5 pt-3.5 pb-1 text-[9.5px]">{item.group}</div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl text-[13.5px] font-medium transition-all cursor-pointer ${
                    active
                      ? isLuxe
                        ? "relative bg-[#D4AF37]/[0.09] text-[#F5E6C8] before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[2px] before:rounded-full before:bg-[#D4AF37] before:shadow-[0_0_12px_#D4AF37]"
                        : "relative bg-[#477BFF]/[0.12] text-white before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[2px] before:rounded-full before:bg-[#42D6C5] before:shadow-[0_0_12px_#42D6C5]"
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        isLuxe
                          ? 'bg-[#D4AF37]/20 text-[#F5E6C8]'
                          : 'bg-[#42D6C5]/20 text-[#42D6C5]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
                </Fragment>
              );
            })}
          </nav>
        </div>

        {/* Bottom Promo & Portal Switch Footer */}
        <div className="p-4 space-y-3 border-t border-white/10">
          {/* Pinned links (Profile, Settings) */}
          {bottomNavItems.length > 0 && (
            <nav className="space-y-1" aria-label="Account Navigation">
              {bottomNavItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13.5px] font-medium transition-all cursor-pointer ${
                      active
                        ? isLuxe
                          ? 'bg-[#D4AF37]/[0.09] text-[#F5E6C8]'
                          : 'bg-[#477BFF]/[0.12] text-white'
                        : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          <div
            className={`rounded-2xl border p-3.5 relative overflow-hidden ${
              isLuxe
                ? 'bg-gradient-to-br from-[#231D12] to-[#141414] border-[#D4AF37]/30'
                : 'bg-gradient-to-br from-[#132549] to-[#0A1326] border-[#477BFF]/35'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              {isLuxe ? (
                <Crown className="w-4 h-4 text-[#D4AF37]" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#42D6C5]" />
              )}
              <span>{isLuxe ? 'Premium Plan' : 'Upgrade to Pro'}</span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              {isLuxe ? 'Unlock advanced expo controls' : 'Get enterprise floor telemetry'}
            </p>
            <button
              type="button"
              onClick={() => onSelectTab((bottomNavItems.length ? bottomNavItems : navItems)[(bottomNavItems.length || navItems.length) - 1]?.id || 'settings')}
              className={`mt-3 w-full py-2 rounded-xl text-xs font-semibold cursor-pointer ${theme.primaryBtnClass}`}
            >
              {isLuxe ? 'Upgrade Plan' : 'Upgrade Now'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                signOut();
                navigate('/signin');
              }}
              className="inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-200 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar with Search Anything + Notifications + Real Avatar */}
        <header
          className={`sticky top-0 z-30 h-[72px] px-4 sm:px-8 border-b flex items-center justify-between gap-4 backdrop-blur-xl ${
            isLuxe
              ? 'bg-[#171717]/90 border-[#D4AF37]/15'
              : 'bg-[#0B1220]/90 border-[#477BFF]/20'
          }`}
        >
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden w-9 h-9 rounded-xl border border-white/15 flex items-center justify-center text-white cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative w-full">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search anything..."
                className={`w-full pl-10 pr-14 py-2 rounded-xl text-xs sm:text-sm border ${theme.inputClass}`}
              />
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2">
                ⌘ K
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {typeof liveFeedEnabled === 'boolean' && onToggleLiveFeed && (
              <button
                type="button"
                onClick={onToggleLiveFeed}
                className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  liveFeedEnabled
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    : 'bg-white/5 border-white/15 text-zinc-400'
                }`}
              >
                <Radio className={`w-3.5 h-3.5 ${liveFeedEnabled ? 'animate-pulse' : ''}`} />
                <span>{liveFeedEnabled ? 'Live Feed' : 'Paused'}</span>
              </button>
            )}

            <ThemeIconButton />

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  markAllNotificationsRead();
                }}
                aria-label="Notifications"
                className="relative w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] flex items-center justify-center text-white cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className={`absolute right-0 mt-2 w-80 rounded-2xl border p-4 shadow-2xl z-50 ${
                    isLuxe
                      ? 'bg-[#1D1D1D] border-[#D4AF37]/30'
                      : 'bg-[#18263B] border-[#477BFF]/35'
                  }`}
                >
                  <div className="text-xs font-semibold text-white mb-2.5">Notifications</div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {notifications.slice(0, 5).map((n) => (
                      <div key={n.id} className="p-2.5 rounded-xl bg-black/25 text-xs">
                        <div className="flex items-center justify-between font-semibold text-white">
                          <span>{n.title}</span>
                          <span className="text-[10px] text-zinc-400">{n.time}</span>
                        </div>
                        <div className="text-zinc-300 mt-0.5">{n.detail}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Real Avatar User Profile Chip */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((p) => !p)}
                className="flex items-center gap-2.5 pl-2 pr-1 py-1 rounded-full hover:bg-white/5 transition cursor-pointer"
              >
                <img
                  src="/images/avatar-ravi.jpg"
                  alt={displayName}
                  className={`w-9 h-9 rounded-full object-cover border ${
                    isLuxe ? 'border-[#D4AF37]/60' : 'border-[#42D6C5]/60'
                  }`}
                />
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-semibold text-white leading-tight">{displayName}</div>
                  <div className="text-[10px] text-zinc-400">{defaultRoleSubtitle}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400 hidden sm:block" />
              </button>

              {profileMenuOpen && (
                <div
                  className={`absolute right-0 mt-2 w-52 rounded-2xl border p-2 shadow-2xl z-50 text-xs ${
                    isLuxe
                      ? 'bg-[#1D1D1D] border-[#D4AF37]/30'
                      : 'bg-[#18263B] border-[#477BFF]/35'
                  }`}
                >
                  <Link
                    to="/dashboard/admin"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl hover:bg-white/10 text-white"
                  >
                    Admin / Organizer Portal
                  </Link>
                  <Link
                    to="/dashboard/exhibitor"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl hover:bg-white/10 text-white"
                  >
                    Exhibitor Portal
                  </Link>
                  <Link
                    to="/"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl hover:bg-white/10 text-zinc-300"
                  >
                    Attendee Public Website
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7 pb-12 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>

    </div>
  );
}