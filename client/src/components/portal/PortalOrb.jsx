import { Sparkles } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { SPLINE_SCENES } from '../../config/spline';
import { useTheme } from '../../context/ThemeContext';
import { canUseWebGL, isLowPower, prefersReducedMotion } from '../../lib/gsap';
import SplineScene from '../three/SplineScene';
import ThreeBoundary from '../three/ThreeBoundary';
import useInViewFlag from '../three/useInViewFlag';
import './fx3d.css';

const COLORS = {
  midnightLuxe: { a: '#d4af37', b: '#f5e6c8' },
  noirModern: { a: '#42d6c5', b: '#8fb3ff' },
};

function Orb({ c, still }) {
  const core = useRef(null);
  const r1 = useRef(null);
  const r2 = useRef(null);
  const r3 = useRef(null);
  useFrame((state, dt) => {
    if (still) return;
    const t = state.clock.elapsedTime;
    core.current.rotation.y += dt * 0.5;
    core.current.rotation.x += dt * 0.25;
    r1.current.rotation.z += dt * 0.6;
    r2.current.rotation.x += dt * 0.45;
    r3.current.rotation.y -= dt * 0.35;
    const s = 1 + Math.sin(t * 1.4) * 0.04;
    core.current.scale.setScalar(s);
    state.camera.position.x += (state.pointer.x * 1.2 - state.camera.position.x) * 0.04;
    state.camera.position.y += (state.pointer.y * 0.8 - state.camera.position.y) * 0.04;
    state.camera.lookAt(0, 0, 0);
  });
  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[3, 3, 4]} intensity={30} color={c.b} />
      <mesh ref={core}>
        <icosahedronGeometry args={[0.8, 1]} />
        <meshStandardMaterial color={c.a} roughness={0.35} metalness={0.2} flatShading />
      </mesh>
      <mesh ref={r1} rotation={[1.2, 0, 0]}>
        <torusGeometry args={[1.35, 0.012, 8, 90]} />
        <meshBasicMaterial color={c.b} />
      </mesh>
      <mesh ref={r2} rotation={[0, 1.1, 0.4]}>
        <torusGeometry args={[1.7, 0.01, 8, 90]} />
        <meshBasicMaterial color={c.a} transparent opacity={0.8} />
      </mesh>
      <mesh ref={r3} rotation={[0.5, 0.2, 1.3]}>
        <torusGeometry args={[2.05, 0.008, 8, 90]} />
        <meshBasicMaterial color={c.b} transparent opacity={0.5} />
      </mesh>
      <Sparkles count={isLowPower() ? 14 : 36} scale={[5, 3.5, 3]} size={2.4} speed={0.4} color={c.b} />
    </>
  );
}

/** Masthead ke kone mein ghoomta 3D orb. Spline URL (config/spline.js -> portal) ho to wo dikhta hai. */
export default function PortalOrb() {
  const { themeId } = useTheme();
  const ref = useRef(null);
  const visible = useInViewFlag(ref);
  if (!canUseWebGL()) return null;
  const c = COLORS[themeId] || COLORS.midnightLuxe;
  return (
    <div ref={ref} className="portal-orb" aria-hidden="true">
      {SPLINE_SCENES.portal ? (
        <SplineScene scene={SPLINE_SCENES.portal} />
      ) : (
        <ThreeBoundary fallback={null}>
          <Canvas dpr={isLowPower() ? 1 : [1, 1.6]} camera={{ position: [0, 0, 5], fov: 40 }} gl={{ alpha: true, antialias: true }} frameloop={visible ? 'always' : 'never'}>
            <Orb c={c} still={prefersReducedMotion()} />
          </Canvas>
        </ThreeBoundary>
      )}
    </div>
  );
}