/**
 * Image jis ki file na mile to fallback image dikhata hai.
 * Use: <Img image={HOME_IMAGES.about} alt="..." className="..." />
 * ya:  <Img src="/images/a.jpg" fallback="/images/b.jpg" />
 */
export default function Img({ image, src, fallback, alt = '', className = '', ...rest }) {
  const main = image?.src ?? src;
  const back = image?.fallback ?? fallback;
  return (
    <img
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