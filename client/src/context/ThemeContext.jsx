import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'eventsphere_theme';

export const THEME_CONFIGS = {
  midnightLuxe: {
    id: 'midnightLuxe',
    name: 'Midnight Luxe',
    tagline: 'Editorial Gold & Obsidian',
    bgHex: '#171717',
    surfaceHex: '#202020',
    surfaceElevatedHex: '#262626',
    secondaryGreyHex: '#6B7280',
    accentHex: '#D4AF37',
    accentSoftHex: '#F5E6C8',
    textMainHex: '#F5E6C8',
    textMutedHex: '#9CA3AF',
    borderClass: 'border-[#D4AF37]/20',
    borderSubtleClass: 'border-white/10',
    bgClass: 'bg-[#171717]',
    surfaceClass: 'bg-[#1E1E1E]',
    surfaceElevatedClass: 'bg-[#252525]',
    textMainClass: 'text-[#F5E6C8]',
    textWhiteClass: 'text-white',
    textMutedClass: 'text-[#9CA3AF]',
    accentTextClass: 'text-[#D4AF37]',
    champagneTextClass: 'text-[#F5E6C8]',
    badgeClass: 'bg-[#221E16] border border-[#D4AF37]/30 text-[#F5E6C8]',
    primaryBtnClass:
      'bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B89024] text-[#171717] font-semibold shadow-[0_4px_20px_rgba(212,175,55,0.28)] hover:shadow-[0_6px_26px_rgba(212,175,55,0.42)]',
    secondaryBtnClass:
      'bg-white/[0.04] border border-[#D4AF37]/30 text-[#F5E6C8] hover:bg-[#D4AF37]/10 hover:border-[#D4AF37]/55',
    outlineBtnClass:
      'bg-transparent border border-white/15 text-white hover:border-[#D4AF37]/50 hover:text-[#F5E6C8]',
    navUnderlineClass: 'bg-[#D4AF37]',
    sphereWordClass: 'text-[#D4AF37]',
    growGradientClass:
      'bg-gradient-to-r from-[#F5E6C8] via-[#D4AF37] to-[#B89024] bg-clip-text text-transparent',
    cardClass:
      'spot-card bg-[#1D1D1D]/90 border border-[#D4AF37]/20 hover:border-[#D4AF37]/45 shadow-[0_10px_30px_rgba(0,0,0,0.35)]',
    iconBoxClass:
      'bg-[#D4AF37]/12 border border-[#D4AF37]/30 text-[#D4AF37]',
    inputClass:
      'bg-[#121212] border border-white/15 text-white placeholder:text-[#6B7280] focus:border-[#D4AF37] focus:outline-none',
    sidebarActiveClass:
      'bg-[#D4AF37]/15 text-[#F5E6C8] border border-[#D4AF37]/35',
    chartPrimaryHex: '#D4AF37',
    chartSecondaryHex: '#F5E6C8',
  },
  noirModern: {
    id: 'noirModern',
    name: 'Noir Modern',
    tagline: 'Midnight Navy & Electric Teal',
    bgHex: '#0B1220',
    surfaceHex: '#18263B',
    surfaceElevatedHex: '#1F314D',
    secondaryGreyHex: '#94A3B8',
    accentHex: '#477BFF',
    accentSoftHex: '#42D6C5',
    textMainHex: '#F0F4FF',
    textMutedHex: '#94A3B8',
    borderClass: 'border-[#477BFF]/25',
    borderSubtleClass: 'border-[#F0F4FF]/10',
    bgClass: 'bg-[#0B1220]',
    surfaceClass: 'bg-[#18263B]',
    surfaceElevatedClass: 'bg-[#1E2F49]',
    textMainClass: 'text-[#F0F4FF]',
    textWhiteClass: 'text-[#F0F4FF]',
    textMutedClass: 'text-[#94A3B8]',
    accentTextClass: 'text-[#42D6C5]',
    champagneTextClass: 'text-[#F0F4FF]',
    badgeClass: 'bg-[#18263B] border border-[#42D6C5]/30 text-[#F0F4FF]',
    primaryBtnClass:
      'bg-gradient-to-r from-[#477BFF] via-[#3A6DF0] to-[#2C5AE0] text-[#F0F4FF] font-semibold shadow-[0_4px_22px_rgba(71,123,255,0.32)] hover:shadow-[0_6px_28px_rgba(66,214,197,0.35)]',
    secondaryBtnClass:
      'bg-[#18263B]/80 border border-[#42D6C5]/35 text-[#F0F4FF] hover:bg-[#42D6C5]/10 hover:border-[#42D6C5]/60',
    outlineBtnClass:
      'bg-transparent border border-[#F0F4FF]/15 text-[#F0F4FF] hover:border-[#477BFF]/60',
    navUnderlineClass: 'bg-gradient-to-r from-[#477BFF] to-[#42D6C5]',
    sphereWordClass: 'text-[#42D6C5]',
    growGradientClass:
      'bg-gradient-to-r from-[#42D6C5] via-[#477BFF] to-[#7AA2FF] bg-clip-text text-transparent',
    cardClass:
      'spot-card bg-[#18263B]/85 border border-[#477BFF]/20 hover:border-[#42D6C5]/45 shadow-[0_12px_32px_rgba(4,9,20,0.45)]',
    iconBoxClass:
      'bg-[#477BFF]/15 border border-[#42D6C5]/30 text-[#42D6C5]',
    inputClass:
      'bg-[#0B1220] border border-[#477BFF]/25 text-[#F0F4FF] placeholder:text-[#64748B] focus:border-[#42D6C5] focus:outline-none',
    sidebarActiveClass:
      'bg-[#477BFF]/20 text-[#F0F4FF] border border-[#42D6C5]/35',
    chartPrimaryHex: '#477BFF',
    chartSecondaryHex: '#42D6C5',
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

  const toggleTheme = () => {
    setThemeId((prev) => (prev === 'midnightLuxe' ? 'noirModern' : 'midnightLuxe'));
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