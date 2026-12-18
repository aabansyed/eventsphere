import { Float, MeshDistortMaterial, Sparkles } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SPLINE_SCENES } from '../../config/spline';
import { canUseWebGL, isLowPower, prefersReducedMotion } from '../../lib/gsap';
import SplineScene from './SplineScene';
import ThreeBoundary from './ThreeBoundary';
import useInViewFlag from './useInViewFlag';

const PALETTES = {
  luxe: { a: '#D4AF37', b: '#F5E6C8', core: '#8A6A12' },
  noir: { a: '#42D6C5', b: '#477BFF', core: '#0E5E7A' },
};

function Satellite({ radius, speed, offset, tilt, color, size }) {
  const ref = useRef(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + offset;
    ref.current.position.set(Math.cos(t) * radius, Math.sin(t * 0.7) * tilt, Math.sin(t) * radius);
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[size, 20, 20]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} />
    </mesh>
  );
}

function Orb({ palette }) {
  const group = useRef(null);
  const shell = useRef(null);
  const ringA = useRef(null);
  const ringB = useRef(null);
  const { viewport } = useThree();

  useFrame((state, dt) => {
    const { pointer } = state;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, pointer.x * 0.7, 3, dt);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -pointer.y * 0.45, 3, dt);
    shell.current.rotation.y += dt * 0.12;
    shell.current.rotation.z += dt * 0.05;
    ringA.current.rotation.z += dt * 0.25;
    ringB.current.rotation.x += dt * 0.18;
  });

  // Badi screen par orb thoda right ki taraf, taake left ka text na dhake
  const x = viewport.width > 8 ? viewport.width * 0.2 : 0;
  const s = viewport.width > 8 ? 1 : 0.8;

  return (
    <group position={[x, 0, 0]} scale={s}>
      <group ref={group}>
        <Float speed={1.6} rotationIntensity={0.2} floatIntensity={0.9}>
          <mesh>
            <sphereGeometry args={[1.15, 64, 64]} />
            <MeshDistortMaterial color={palette.core} distort={0.32} speed={1.6} roughness={0.25} metalness={0.7} />
          </mesh>
          <mesh ref={shell}>
            <icosahedronGeometry args={[1.8, 2]} />
            <meshBasicMaterial color={palette.a} wireframe transparent opacity={0.32} />
          </mesh>
          <mesh ref={ringA} rotation={[Math.PI / 2.3, 0, 0]}>
            <torusGeometry args={[2.45, 0.012, 16, 180]} />
            <meshBasicMaterial color={palette.b} transparent opacity={0.75} />
          </mesh>
          <mesh ref={ringB} rotation={[0.35, 0, Math.PI / 5]}>
            <torusGeometry args={[2.85, 0.01, 16, 180]} />
            <meshBasicMaterial color={palette.a} transparent opacity={0.5} />
          </mesh>
          <Satellite radius={2.45} speed={0.55} offset={0} tilt={0.5} color={palette.b} size={0.09} />
          <Satellite radius={2.85} speed={-0.4} offset={2} tilt={0.9} color={palette.a} size={0.075} />
          <Satellite radius={2.1} speed={0.8} offset={4} tilt={0.3} color={palette.a} size={0.06} />
        </Float>
      </group>
    </group>
  );
}

/** Hero ke peeche tairta hua 3D "sphere" (EventSphere ka apna logo-idea). Spline URL set ho to Spline chalta hai. */
export default function HeroOrb({ isLuxe }) {
  const wrap = useRef(null);
  const visible = useInViewFlag(wrap);
  const [ok, setOk] = useState(false);
  const low = typeof window !== 'undefined' && isLowPower();
  const palette = isLuxe ? PALETTES.luxe : PALETTES.noir;

  useEffect(() => {
    setOk(!prefersReducedMotion() && canUseWebGL());
  }, []);

  return (
    <div ref={wrap} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] opacity-70 lg:opacity-100">
      {ok && SPLINE_SCENES.hero && <SplineScene scene={SPLINE_SCENES.hero} />}
      {ok && !SPLINE_SCENES.hero && (
        <ThreeBoundary>
          <Canvas
            frameloop={visible ? 'always' : 'never'}
            dpr={low ? 1 : [1, 1.75]}
            camera={{ position: [0, 0, 7], fov: 45 }}
            gl={{ antialias: !low, alpha: true, powerPreference: 'high-performance' }}
            eventSource={document.body}
            eventPrefix="client"
            style={{ pointerEvents: 'none' }}
          >
            <ambientLight intensity={0.5} />
            <pointLight position={[5, 4, 5]} intensity={90} color={palette.a} />
            <pointLight position={[-6, -3, -2]} intensity={70} color={palette.b} />
            <Orb palette={palette} />
            <Sparkles count={low ? 30 : 80} scale={[12, 7, 6]} size={2.4} speed={0.35} color={palette.b} />
          </Canvas>
        </ThreeBoundary>
      )}
    </div>
  );
}