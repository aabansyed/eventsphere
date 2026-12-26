import { Suspense, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from '../../lib/gsap';

// section tab load ho jab user us ke qareeb pohanche
export default function LazySection({ height = '100vh', children }) {
  const ref = useRef(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { rootMargin: '900px 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!show) return undefined;
    const timer = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => clearTimeout(timer);
  }, [show]);

  const space = <div style={{ minHeight: height }} />;
  return <div ref={ref}>{show ? <Suspense fallback={space}>{children}</Suspense> : space}</div>;
}