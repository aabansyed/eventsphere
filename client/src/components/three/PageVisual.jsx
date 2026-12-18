import { RoundedBox } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useTheme } from '../../context/ThemeContext';
import { canUseWebGL, isLowPower, prefersReducedMotion } from '../../lib/gsap';
import { Matte, TLight } from './Matte';
import { PALETTES_3D } from './palette3d';
import ThreeBoundary from './ThreeBoundary';
import useInViewFlag from './useInViewFlag';

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const GRID = [-1, 0, 1].flatMap((r, ri) =>
  [-1, 0, 1].map((c, ci) => {
    const id = ri * 3 + ci;
    return { id, x: c * 1.3, z: r * 1.3, h: 0.5 + hash(id + 4) * 1.1, tone: id % 4 };
  }),
);

/** Events page: chhota matte expo hall + uske upar tairta hua "pass" */
function ExpoScene({ palette }) {
  const group = useRef(null);
  const ticket = useRef(null);
  const meshes = useRef([]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const { pointer } = state;
    group.current.rotation.y = -0.6 + t * 0.12 + pointer.x * 0.35;
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -pointer.y * 0.08, 3, dt);
    GRID.forEach((b, i) => {
      const m = meshes.current[i];
      if (!m) return;
      const h = b.h * (1 + 0.18 * Math.sin(t * 1.4 + b.x * 1.1 + b.z * 0.8));
      m.scale.y = h;
      m.position.y = h / 2;
    });
    ticket.current.position.y = 2.7 + Math.sin(t * 1.3) * 0.12;
    ticket.current.rotation.y = t * 0.5;
  });

  return (
    <group ref={group} position={[0, -1, 0]}>
      <RoundedBox args={[4.8, 0.3, 4.8]} radius={0.12} smoothness={4} position={[0, -0.17, 0]}>
        <Matte color={palette.floor} />
      </RoundedBox>
      {GRID.map((b, i) => (
        <RoundedBox
          key={b.id}
          ref={(el) => {
            meshes.current[i] = el;
          }}
          args={[0.95, 1, 0.95]}
          radius={0.07}
          smoothness={3}
          position={[b.x, b.h / 2, b.z]}
          scale={[1, b.h, 1]}
        >
          <Matte color={palette.booths[b.tone]} />
        </RoundedBox>
      ))}
      <group ref={ticket} position={[0, 2.7, 0]}>
        <RoundedBox args={[2.1, 1.2, 0.08]} radius={0.06} smoothness={3}>
          <Matte color={palette.sphere} />
        </RoundedBox>
        <mesh position={[-0.55, 0.18, 0.05]}>
          <boxGeometry args={[0.9, 0.08, 0.02]} />
          <Matte color={palette.booths[4]} />
        </mesh>
        <mesh position={[-0.7, -0.05, 0.05]}>
          <boxGeometry args={[0.6, 0.06, 0.02]} />
          <Matte color={palette.booths[4]} />
        </mesh>
        <mesh position={[0.62, -0.28, 0.05]}>
          <boxGeometry args={[0.55, 0.3, 0.02]} />
          <Matte color={palette.accent} />
        </mesh>
      </group>
    </group>
  );
}

/** About page: matte "EventSphere" sphere, rings aur chakkar katte chhote satellites */
function SphereScene({ palette }) {
  const group = useRef(null);
  const ringA = useRef(null);
  const ringB = useRef(null);
  const sats = useRef([]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const { pointer } = state;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, pointer.x * 0.6 + t * 0.15, 3, dt);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -pointer.y * 0.3, 3, dt);
    ringA.current.rotation.z += dt * 0.35;
    ringB.current.rotation.x += dt * 0.25;
    sats.current.forEach((m, i) => {
      if (!m) return;
      const a = t * (0.4 + i * 0.12) + i * 1.7;
      const r = 2.1 + (i % 2) * 0.5;
      m.position.set(Math.cos(a) * r, Math.sin(a * 0.8) * 0.6, Math.sin(a) * r);
    });
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[1.15, 48, 48]} />
        <Matte color={palette.sphere} roughness={0.85} />
      </mesh>
      <mesh ref={ringA} rotation-x={Math.PI / 2.3}>
        <torusGeometry args={[1.75, 0.04, 16, 100]} />
        <Matte color={palette.ring} />
      </mesh>
      <mesh ref={ringB} rotation-z={Math.PI / 5}>
        <torusGeometry args={[2.2, 0.03, 16, 100]} />
        <Matte color={palette.booths[2]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            sats.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.13, 20, 20]} />
          <Matte color={palette.booths[i % 4]} />
        </mesh>
      ))}
    </group>
  );
}

/** Andar ke pages ke hero ka halka 3D. kind = 'events' | 'about'. Screen se bahar hone par ruk jata hai. */
export default function PageVisual({ kind = 'events' }) {
  const { themeId } = useTheme();
  const palette = PALETTES_3D[themeId] || PALETTES_3D.midnightLuxe;
  const wrap = useRef(null);
  const visible = useInViewFlag(wrap);
  const [ok, setOk] = useState(false);
  const low = typeof window !== 'undefined' && isLowPower();

  useEffect(() => {
    setOk(!prefersReducedMotion() && canUseWebGL());
  }, []);

  const isAbout = kind === 'about';

  return (
    <div ref={wrap} aria-hidden="true" className="pointer-events-none relative h-[260px] w-full">
      {ok && (
        <ThreeBoundary>
          <Canvas
            flat
            frameloop={visible ? 'always' : 'never'}
            dpr={low ? 1 : [1, 1.5]}
            camera={isAbout ? { position: [0, 0, 8.5], fov: 32 } : { position: [8, 6.5, 8], fov: 24 }}
            gl={{ antialias: !low, alpha: true, powerPreference: 'high-performance' }}
            eventSource={document.body}
            eventPrefix="client"
            style={{ pointerEvents: 'none' }}
          >
            <TLight kind="ambientLight" color={palette.light.fill} intensity={1.15} />
            <TLight kind="directionalLight" color={palette.light.key} intensity={2.3} position={[5, 8, 5]} />
            <TLight kind="directionalLight" color={palette.accent} intensity={0.7} position={[-6, 3, -4]} />
            {isAbout ? <SphereScene palette={palette} /> : <ExpoScene palette={palette} />}
          </Canvas>
        </ThreeBoundary>
      )}
    </div>
  );
}