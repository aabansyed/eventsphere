import { lazy, Suspense } from 'react';
import ThreeBoundary from './ThreeBoundary';

// Spline ka runtime bhaari hai, isliye sirf tab download hota hai jab scene URL set ho
const Spline = lazy(() => import('@splinetool/react-spline'));

/** Spline scene dikhata hai. `scene` = .splinecode URL (config/spline.js). Fail ho to `fallback` dikhta hai. */
export default function SplineScene({ scene, className = '', fallback = null }) {
  return (
    <ThreeBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <Spline scene={scene} className={className} style={{ width: '100%', height: '100%' }} />
      </Suspense>
    </ThreeBoundary>
  );
}