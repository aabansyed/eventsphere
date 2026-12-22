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