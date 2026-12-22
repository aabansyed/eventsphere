import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { canUseWebGL, isLowPower, prefersReducedMotion } from '../../lib/gsap';
import ThreeBoundary from './ThreeBoundary';

// Kinare par tairti wireframe shapes: [x, y, z, kind, size, speed, depth]
const SHAPES = [
  [-5.2, 2.4, -1, 0, 0.55, 0.4, 1.0],
  [5.4, 1.2, -2, 1, 0.7, 0.3, 0.6],
  [-5.6, -1.6, -2, 2, 0.5, 0.5, 1.4],
  [5.0, -2.8, -1, 3, 0.6, 0.35, 0.8],
  [-4.6, -4.4, -3, 1, 0.45, 0.45, 1.2],
  [5.6, 4.2, -3, 2, 0.5, 0.3, 0.5],
];

function Shapes({ a, b, still }) {
  const refs = useRef([]);
  const scroll = useRef(0);
  useEffect(() => {
    const on = () => { scroll.current = window.scrollY; };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    SHAPES.forEach(([x, y, , , , speed, depth], i) => {
      const m = refs.current[i];
      if (!m) return;
      if (!still) {
        m.rotation.x += dt * speed * 0.5;
        m.rotation.y += dt * speed * 0.7;
      }
      const targetY = y + scroll.current * 0.004 * depth + Math.sin(t * 0.6 + i) * 0.15;
      m.position.y += (targetY - m.position.y) * 0.08;
      m.position.x = x + state.pointer.x * 0.25 * depth;
    });
  });
  return (
    <>
      {SHAPES.map(([x, y, z, kind, size], i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} position={[x, y, z]}>
          {kind === 0 && <octahedronGeometry args={[size, 0]} />}
          {kind === 1 && <icosahedronGeometry args={[size, 0]} />}
          {kind === 2 && <torusGeometry args={[size, size * 0.12, 8, 40]} />}
          {kind === 3 && <boxGeometry args={[size, size, size]} />}
          <meshBasicMaterial color={i % 2 ? b : a} wireframe transparent opacity={0.55} />
        </mesh>
      ))}
    </>
  );
}

/** Poore page ke peeche halke 3D wireframe shapes jo scroll aur mouse ke saath khiskte hain. */
export default function AmbientField() {
  const { themeId } = useTheme();
  const [ok, setOk] = useState(false);
  useEffect(() => {
    setOk(canUseWebGL() && !isLowPower());
  }, []);
  if (!ok) return null;
  const c = themeId === 'noirModern' ? ['#477bff', '#42d6c5'] : ['#d4af37', '#f5e6c8'];
  return (
    <div className="ambient-field" aria-hidden="true">
      <ThreeBoundary fallback={null}>
        <Canvas dpr={1} camera={{ position: [0, 0, 8], fov: 50 }} gl={{ alpha: true, antialias: false }}>
          <Shapes a={c[0]} b={c[1]} still={prefersReducedMotion()} />
        </Canvas>
      </ThreeBoundary>
    </div>
  );
}