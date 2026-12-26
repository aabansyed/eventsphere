import { flushSync } from 'react-dom';
import './theme-transition.css';
import { createContext, useContext, useEffect, useState } from 'react';
import '../styles/matte.css';

const STORAGE_KEY = 'eventsphere_theme';

export const THEME_CONFIGS = {
  // Matte warm: kala-bhoora charcoal, peetal (brass) accent, haddi jaisa safed
  midnightLuxe: {
    id: 'midnightLuxe',
    name: 'Midnight Luxe',
    tagline: 'Matte Brass & Warm Charcoal',
    bgHex: '#161412',
    surfaceHex: '#1D1A17',
    surfaceElevatedHex: '#26221E',
    secondaryGreyHex: '#7A7164',
    accentHex: '#C2A266',
    accentSoftHex: '#EADFC8',
    textMainHex: '#EADFC8',
    textMutedHex: '#A39A8B',
    borderClass: 'border-[#C2A266]/20',
    borderSubtleClass: 'border-white/10',
    bgClass: 'bg-[#161412]',
    surfaceClass: 'bg-[#1B1815]',
    surfaceElevatedClass: 'bg-[#24201C]',
    textMainClass: 'text-[#EADFC8]',
    textWhiteClass: 'text-white',
    textMutedClass: 'text-[#A39A8B]',
    accentTextClass: 'text-[#C2A266]',
    champagneTextClass: 'text-[#EADFC8]',
    badgeClass: 'bg-[#211D19] border border-[#C2A266]/30 text-[#EADFC8]',
    primaryBtnClass:
      'bg-[#C2A266] text-[#161412] font-semibold shadow-[0_1px_0_rgba(255,255,255,0.16)_inset,0_10px_24px_rgba(0,0,0,0.35)] hover:bg-[#D2B57C]',
    secondaryBtnClass:
      'bg-white/[0.03] border border-[#C2A266]/30 text-[#EADFC8] hover:bg-[#C2A266]/10 hover:border-[#C2A266]/55',
    outlineBtnClass:
      'bg-transparent border border-white/15 text-white hover:border-[#C2A266]/50 hover:text-[#EADFC8]',
    navUnderlineClass: 'bg-[#C2A266]',
    sphereWordClass: 'text-[#C2A266]',
    growGradientClass: 'bg-gradient-to-r from-[#EADFC8] to-[#C2A266] bg-clip-text text-transparent',
    cardClass:
      'spot-card bg-[#1C1916]/90 border border-[#C2A266]/15 hover:border-[#C2A266]/40 shadow-[0_10px_30px_rgba(0,0,0,0.3)]',
    iconBoxClass: 'bg-[#C2A266]/10 border border-[#C2A266]/25 text-[#C2A266]',
    inputClass:
      'bg-[#110F0D] border border-white/15 text-white placeholder:text-[#7A7164] focus:border-[#C2A266] focus:outline-none',
    sidebarActiveClass: 'bg-[#C2A266]/15 text-[#EADFC8] border border-[#C2A266]/35',
    chartPrimaryHex: '#C2A266',
    chartSecondaryHex: '#EADFC8',
  },
  // Matte cool: slate ink, denim blue aur sage-teal, bina neon ke
  noirModern: {
    id: 'noirModern',
    name: 'Noir Modern',
    tagline: 'Matte Slate, Denim & Sage',
    bgHex: '#0F1318',
    surfaceHex: '#171C23',
    surfaceElevatedHex: '#1F2630',
    secondaryGreyHex: '#8E9AAB',
    accentHex: '#6F8FC9',
    accentSoftHex: '#78B5AA',
    textMainHex: '#E7ECF3',
    textMutedHex: '#8E9AAB',
    borderClass: 'border-[#6F8FC9]/25',
    borderSubtleClass: 'border-[#E7ECF3]/10',
    bgClass: 'bg-[#0F1318]',
    surfaceClass: 'bg-[#141920]',
    surfaceElevatedClass: 'bg-[#1C232D]',
    textMainClass: 'text-[#E7ECF3]',
    textWhiteClass: 'text-[#E7ECF3]',
    textMutedClass: 'text-[#8E9AAB]',
    accentTextClass: 'text-[#78B5AA]',
    champagneTextClass: 'text-[#E7ECF3]',
    badgeClass: 'bg-[#171C23] border border-[#78B5AA]/30 text-[#E7ECF3]',
    primaryBtnClass:
      'bg-[#6F8FC9] text-[#0F1318] font-semibold shadow-[0_1px_0_rgba(255,255,255,0.16)_inset,0_10px_24px_rgba(0,0,0,0.4)] hover:bg-[#86A3D8]',
    secondaryBtnClass:
      'bg-[#171C23]/80 border border-[#78B5AA]/35 text-[#E7ECF3] hover:bg-[#78B5AA]/10 hover:border-[#78B5AA]/60',
    outlineBtnClass:
      'bg-transparent border border-[#E7ECF3]/15 text-[#E7ECF3] hover:border-[#6F8FC9]/60',
    navUnderlineClass: 'bg-[#78B5AA]',
    sphereWordClass: 'text-[#78B5AA]',
    growGradientClass: 'bg-gradient-to-r from-[#78B5AA] to-[#9DB4DC] bg-clip-text text-transparent',
    cardClass:
      'spot-card bg-[#151A21]/90 border border-[#6F8FC9]/18 hover:border-[#78B5AA]/45 shadow-[0_12px_32px_rgba(4,8,14,0.45)]',
    iconBoxClass: 'bg-[#6F8FC9]/12 border border-[#78B5AA]/28 text-[#78B5AA]',
    inputClass:
      'bg-[#0C1015] border border-[#6F8FC9]/25 text-[#E7ECF3] placeholder:text-[#5E6B7C] focus:border-[#78B5AA] focus:outline-none',
    sidebarActiveClass: 'bg-[#6F8FC9]/18 text-[#E7ECF3] border border-[#78B5AA]/35',
    chartPrimaryHex: '#6F8FC9',
    chartSecondaryHex: '#78B5AA',
  },
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved && THEME_CONFIGS[saved] ? saved : 'midnightLuxe';
    } catch {
      return 'midnightLuxe';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, themeId);
    } catch {
      // Ignore storage errors in restricted environments
    }
    const cfg = THEME_CONFIGS[themeId];
    document.body.style.backgroundColor = cfg.bgHex;
    document.body.style.color = cfg.textMainHex;
  }, [themeId]);

  // naya theme toggle button se gol lehar ki tarah phailta hai
  const toggleTheme = (event) => {
    const next = themeId === 'midnightLuxe' ? 'noirModern' : 'midnightLuxe';
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // purana browser: seedha badal do
    if (!document.startViewTransition || still) {
      setThemeId(next);
      return;
    }

    const box = event?.currentTarget?.getBoundingClientRect();
    const x = box ? box.left + box.width / 2 : window.innerWidth;
    const y = box ? box.top + box.height / 2 : 0;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const html = document.documentElement;
    html.classList.add('theme-switching');
    const transition = document.startViewTransition(() => flushSync(() => setThemeId(next)));
    transition.ready
      .then(() => {
        html.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 700, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
        );
      })
      .catch(() => {});
    transition.finished.finally(() => html.classList.remove('theme-switching'));
  };

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme: THEME_CONFIGS[themeId],
        setThemeId,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}