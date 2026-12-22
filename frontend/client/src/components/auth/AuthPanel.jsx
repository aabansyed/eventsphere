import { PAGE_IMAGES } from '../../config/homeImages';
import { useTheme } from '../../context/ThemeContext';
import Img from '../common/Img';

/** Photo wala baen panel. children = neeche ka text. */
export default function AuthPanel({ children }) {
  const { theme } = useTheme();
  return (
    <div className="relative flex h-full min-h-[560px] flex-col justify-end p-12 xl:p-16">
      <div className="absolute inset-0" aria-hidden="true">
        <Img image={PAGE_IMAGES.auth} alt="" loading="eager" className="h-full w-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/35" aria-hidden="true" />
      <div
        className="absolute inset-0 opacity-60"
        style={{ background: `radial-gradient(ellipse at 0% 100%, ${theme.bgHex}, transparent 60%)` }}
        aria-hidden="true"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}