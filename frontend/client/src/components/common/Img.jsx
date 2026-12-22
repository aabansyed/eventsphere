import { resolveImage } from '../../config/themeImages';
import { useTheme } from '../../context/ThemeContext';

/**
 * Theme ke mutabiq image dikhata hai; file na mile to fallback.
 * Use: <Img image={HOME_IMAGES.about} alt="..." className="..." />
 * ya:  <Img src="/images/a.jpg" fallback="/images/b.jpg" />
 */
export default function Img({ image, src, fallback, alt = '', className = '', ...rest }) {
  const { themeId } = useTheme();
  const original = image?.src ?? src;
  const main = resolveImage(original, themeId);
  const back = image?.fallback ?? fallback ?? original;
  return (
    <img
      key={main}
      src={main}
      alt={alt}
      loading="lazy"
      draggable="false"
      className={className}
      onError={(e) => {
        const el = e.currentTarget;
        if (back && !el.dataset.fell) {
          el.dataset.fell = '1';
          el.src = back;
        }
      }}
      {...rest}
    />
  );
}