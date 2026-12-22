import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import EventSphereLogo from './EventSphereLogo';
import { NAV_LINKS } from '../config/themes';

export default function Navbar({
  theme,
  activeNav,
  onSelectNav,
  onToggleTheme,
  onOpenAuth,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLuxe = theme.id === 'midnightLuxe';

  return (
    <header className="relative z-30 w-full">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12 h-[84px] flex items-center justify-between">
        <EventSphereLogo themeId={theme.id} sphereWordColor={theme.sphereWordColor} />

        {/* Center Navigation */}
        <nav className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((item) => {
            const isActive = activeNav === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onSelectNav(item)}
                className={`relative py-1.5 text-[14.5px] font-medium transition-colors cursor-pointer ${
                  isActive ? 'text-white' : 'text-[#B8BCC6] hover:text-white'
                }`}
              >
                {item}
                {isActive && (
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full ${theme.navUnderline}`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-3">
          {/* Exact screenshot circular Sun / Moon theme toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={`Switch to ${isLuxe ? 'Noir Modern' : 'Midnight Luxe'}`}
            aria-label={`Switch UI theme (current: ${theme.name})`}
            className={`w-10 h-10 rounded-full bg-white/[0.04] border backdrop-blur-md flex items-center justify-center transition-all duration-300 cursor-pointer ${theme.toggleRingClass}`}
          >
            {isLuxe ? <Sun className="w-[17px] h-[17px]" /> : <Moon className="w-[17px] h-[17px]" />}
          </button>

          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-full text-[13.5px] font-medium text-white bg-white/[0.04] border border-white/20 hover:bg-white/[0.1] transition cursor-pointer"
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className={`hidden sm:inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-[13.5px] transition-all duration-300 cursor-pointer ${theme.primaryBtnClass}`}
          >
            <span>Get Started</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] flex items-center justify-center text-white"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden mx-6 mb-4 p-4 rounded-2xl bg-[#0D101A]/95 border border-white/15 backdrop-blur-xl space-y-2">
          {NAV_LINKS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                onSelectNav(item);
                setMobileOpen(false);
              }}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm font-medium ${
                activeNav === item ? 'bg-white/10 text-white' : 'text-zinc-300 hover:bg-white/5'
              }`}
            >
              {item}
            </button>
          ))}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth('signin');
              }}
              className="flex-1 py-2 rounded-full text-sm border border-white/20 text-white"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth('signup');
              }}
              className={`flex-1 py-2 rounded-full text-sm ${theme.primaryBtnClass}`}
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
