import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

// Tab ke kinare kitne tirchhe hon (px mein, har width par ek jaisa angle)
const SLANT = 14;
const tabClip = `polygon(${SLANT}px 0, 100% 0, calc(100% - ${SLANT}px) 100%, 0 100%)`;
const trackClip = `polygon(${SLANT + 4}px 0, 100% 0, calc(100% - ${SLANT + 4}px) 100%, 0 100%)`;

/**
 * Tirchhe (parallelogram) tabs wala navbar. Active tab par rang ka patta ek tab se doosre tak sarakta hai,
 * aur hover par halka fill left se bhar jata hai.
 */
export default function SlantedNav({ items }) {
  const { themeId } = useTheme();
  const isLuxe = themeId === 'midnightLuxe';
  const fill = isLuxe
    ? 'bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B89024]'
    : 'bg-gradient-to-r from-[#477BFF] to-[#42D6C5]';
  const activeText = isLuxe ? 'text-[#171717]' : 'text-[#0B1220]';

  return (
    <nav aria-label="Primary Navigation" className="hidden xl:block">
      <div className="flex items-center gap-1 bg-white/[0.05] p-1" style={{ clipPath: trackClip }}>
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            style={{ clipPath: tabClip }}
            className="group relative isolate flex h-10 items-center px-7 text-[14px] font-medium transition-colors"
          >
            {({ isActive }) => (
              <>
                {isActive ? (
                  <motion.span
                    layoutId="slant-active"
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    className={`absolute inset-0 -z-10 ${fill}`}
                  />
                ) : (
                  <span className="absolute inset-0 -z-10 origin-left scale-x-0 bg-white/10 transition-transform duration-300 group-hover:scale-x-100" />
                )}
                <span className={isActive ? `${activeText} font-semibold` : 'text-[#B8BCC6] transition group-hover:text-white'}>
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}