import { useEffect, useState } from 'react';

/** Element screen par ho tabhi true. 3D ko offscreen rok dete hain taake laptop garam na ho. */
export default function useInViewFlag(ref, margin = '120px') {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!ref.current) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, margin]);
  return visible;
}