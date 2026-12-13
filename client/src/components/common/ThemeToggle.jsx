import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function ThemeIconButton() {
  const { themeId, theme, toggleTheme } = useTheme();
  const isLuxe = themeId === 'midnightLuxe';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={`Switch to ${isLuxe ? 'Noir Modern' : 'Midnight Luxe'}`}
      aria-label={`Switch theme (active: ${theme.name})`}
      className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 cursor-pointer ${
        isLuxe
          ? 'bg-white/[0.04] border-[#D4AF37]/35 text-[#D4AF37] hover:bg-[#D4AF37]/12'
          : 'bg-[#18263B] border-[#42D6C5]/35 text-[#F0F4FF] hover:border-[#42D6C5]/70'
      }`}
    >
      {isLuxe ? <Sun className="w-[17px] h-[17px]" /> : <Moon className="w-[17px] h-[17px]" />}
    </button>
  );
}

export function ThemeSwitcherBar() {
  const { themeId, setThemeId } = useTheme();
  const isLuxe = themeId === 'midnightLuxe';

  return (
    <div
      className={`inline-flex items-center p-1 rounded-full border backdrop-blur-xl shadow-lg transition-colors duration-300 ${
        isLuxe
          ? 'bg-[#171717]/90 border-[#D4AF37]/25'
          : 'bg-[#0B1220]/90 border-[#477BFF]/30'
      }`}
      role="group"
      aria-label="Theme Switcher"
    >
      <button
        type="button"
        onClick={(e) => setThemeId('midnightLuxe', e)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
          isLuxe
            ? 'bg-gradient-to-r from-[#E5C158] to-[#D4AF37] text-[#171717]'
            : 'text-[#94A3B8] hover:text-[#F0F4FF]'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
        <span>Midnight Luxe</span>
      </button>
      <button
        type="button"
        onClick={(e) => setThemeId('noirModern', e)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
          !isLuxe
            ? 'bg-gradient-to-r from-[#477BFF] to-[#42D6C5] text-[#0B1220] font-semibold'
            : 'text-[#9CA3AF] hover:text-[#F5E6C8]'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
        <span>Noir Modern</span>
      </button>
    </div>
  );
}