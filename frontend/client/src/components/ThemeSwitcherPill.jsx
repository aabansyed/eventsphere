import { Moon, Sun } from 'lucide-react';

export default function ThemeSwitcherPill({ activeThemeId, onSelectTheme }) {
  const isLuxe = activeThemeId === 'midnightLuxe';

  return (
    <div
      className={`fixed bottom-5 right-5 z-40 inline-flex items-center p-1 rounded-full backdrop-blur-xl border shadow-2xl transition-colors duration-300 ${
        isLuxe
          ? 'bg-[#12100C]/85 border-[#E5B85C]/25'
          : 'bg-[#07132B]/85 border-[#38BDF8]/30'
      }`}
      role="group"
      aria-label="Switch EventSphere UI Theme"
    >
      <button
        type="button"
        onClick={() => onSelectTheme('midnightLuxe')}
        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all duration-250 cursor-pointer ${
          isLuxe
            ? 'bg-gradient-to-r from-[#F0C86E] to-[#C88E32] text-[#110D06] shadow-[0_2px_14px_rgba(229,184,92,0.35)]'
            : 'text-[#9FB2CE] hover:text-white'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
        <span>Midnight Luxe</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTheme('noirModern')}
        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all duration-250 cursor-pointer ${
          !isLuxe
            ? 'bg-gradient-to-r from-[#3EA3FF] to-[#1D63ED] text-white shadow-[0_2px_14px_rgba(56,189,248,0.4)]'
            : 'text-[#A8A296] hover:text-white'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
        <span>Noir Modern</span>
      </button>
    </div>
  );
}
