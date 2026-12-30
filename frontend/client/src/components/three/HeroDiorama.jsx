import { ContactShadows, RoundedBox } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { SPLINE_SCENES } from '../../config/spline';
import { canUseWebGL, isLowPower, prefersReducedMotion } from '../../lib/gsap';
import { Matte, TLight } from './Matte';
import { PALETTES_3D } from './palette3d';
import SplineScene from './SplineScene';
import ThreeBoundary from './ThreeBoundary';
import useInViewFlag from './useInViewFlag';

const GAP = 1.55;
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Booth ka layout: 6 x 4 stands, beech mein "+" shape ki aisle
const BOOTHS = [];
[-2, -1, 1, 2].forEach((r) =>
  [-3, -2, -1, 1, 2, 3].forEach((c) => {
    const id = BOOTHS.length;
    BOOTHS.push({ id, x: c * GAP, z: r * GAP, h: 0.5 + hash(id) * 1.25, tone: Math.floor(hash(id + 50) * 4) });
  }),
);

const GROUND = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function Booth({ b, palette, rig }) {
  const mesh = useRef(null);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const { hit, active, explode } = rig.current;
    const d2 = (hit.x - b.x) ** 2 + (hit.z - b.z) ** 2;
    const wave = 0.12 * Math.sin(t * 1.3 + b.x * 0.7 + b.z * 0.55);
    const lift = active * Math.exp(-d2 / 2.4) * 0.9;
    const h = b.h * (1 + wave);
    const m = mesh.current;
    m.scale.y = THREE.MathUtils.damp(m.scale.y, h, 6, dt);
    m.position.set(b.x * (1 + explode * 0.55), m.scale.y / 2 + lift + explode * (0.5 + b.h * 1.3), b.z * (1 + explode * 0.55));
  });
  return (
    <RoundedBox ref={mesh} args={[1.1, 1, 1.1]} radius={0.09} smoothness={3} scale={[1, b.h, 1]}>
      <Matte color={palette.booths[b.tone]} />
    </RoundedBox>
  );
}

function Centerpiece({ palette }) {
  const bob = useRef(null);
  const sphere = useRef(null);
  const ringA = useRef(null);
  const ringB = useRef(null);
  useFrame((s, dt) => {
    bob.current.position.y = 2 + Math.sin(s.clock.elapsedTime * 1.2) * 0.14;
    sphere.current.rotation.y += dt * 0.35;
    ringA.current.rotation.z += dt * 0.4;
    ringB.current.rotation.x += dt * 0.3;
  });
  return (
    <group>
      <mesh position-y={0.45}>
        <cylinderGeometry args={[0.55, 0.72, 0.9, 40]} />
        <Matte color={palette.booths[4]} />
      </mesh>
      <group ref={bob} position-y={2}>
        <mesh ref={sphere}>
          <sphereGeometry args={[0.82, 48, 48]} />
          <Matte color={palette.sphere} roughness={0.85} />
        </mesh>
        <mesh ref={ringA} rotation-x={Math.PI / 2.4}>
          <torusGeometry args={[1.35, 0.045, 16, 100]} />
          <Matte color={palette.ring} />
        </mesh>
        <mesh ref={ringB} rotation-z={Math.PI / 5}>
          <torusGeometry args={[1.75, 0.032, 16, 100]} />
          <Matte color={palette.booths[2]} />
        </mesh>
      </group>
    </group>
  );
}

function Visitors({ palette }) {
  const refs = useRef([]);
  const items = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        axis: i % 2,
        off: hash(i + 9) * Math.PI * 2,
        speed: 0.25 + hash(i + 3) * 0.35,
        lane: hash(i + 20) > 0.5 ? 0.85 : -0.85,
      })),
    [],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    items.forEach((it, i) => {
      const m = refs.current[i];
      if (!m) return;
      const u = Math.sin(t * it.speed + it.off);
      if (it.axis === 0) m.position.set(u * 5.2, 0.17, it.lane);
      else m.position.set(it.lane, 0.17, u * 3.5);
    });
  });
  return items.map((it, i) => (
    <mesh
      key={i}
      ref={(el) => {
        refs.current[i] = el;
      }}
    >
      <sphereGeometry args={[0.14, 20, 20]} />
      <Matte color={palette.visitor} roughness={0.8} />
    </mesh>
  ));
}

function Scene({ palette, progress }) {
  const group = useRef(null);
  const moved = useRef(false);
  const rig = useRef({ hit: new THREE.Vector3(99, 0, 99), active: 0, explode: 0 });
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const { viewport } = useThree();

  useEffect(() => {
    const on = () => {
      moved.current = true;
    };
    window.addEventListener('pointermove', on, { once: true });
    return () => window.removeEventListener('pointermove', on);
  }, []);

  useFrame((state, dt) => {
    const { pointer, raycaster, camera, clock } = state;
    const r = rig.current;
    const p = progress?.get ? progress.get() : 0;

    // Mouse ke neeche floor ka point nikaal ke booths ko wahan se uthate hain
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.ray.intersectPlane(GROUND, tmp)) {
      group.current.worldToLocal(tmp);
      r.hit.lerp(tmp, 1 - Math.exp(-8 * dt));
    }
    r.active = THREE.MathUtils.damp(r.active, moved.current ? 1 : 0, 3, dt);
    r.explode = THREE.MathUtils.damp(r.explode, p, 4, dt);

    group.current.rotation.y = -0.55 + clock.elapsedTime * 0.07 + pointer.x * 0.3 + r.explode * 1.1;
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -pointer.y * 0.05, 3, dt);

    // scroll par camera upar chadhta hai (top-down jaisa)
    camera.position.set(11 * (1 - 0.35 * r.explode), 9.5 + 5.5 * r.explode, 11 * (1 - 0.35 * r.explode));
    camera.lookAt(0, 0.3, 0);
  });

  const s = THREE.MathUtils.clamp(viewport.width / 17, 0.5, 0.92);
  const x = viewport.width > 9 ? viewport.width * 0.2 : 0;

  return (
    <group position={[x, -0.4, 0]} scale={s}>
      <group ref={group}>
        <RoundedBox args={[11.5, 0.5, 8.2]} radius={0.2} smoothness={4} position={[0, -0.27, 0]}>
          <Matte color={palette.floor} />
        </RoundedBox>
        <mesh position={[0, 0.005, 0]}>
          <boxGeometry args={[11, 0.03, 2]} />
          <Matte color={palette.strip} />
        </mesh>
        <mesh position={[0, 0.005, 0]}>
          <boxGeometry args={[2, 0.03, 7.6]} />
          <Matte color={palette.strip} />
        </mesh>
        {BOOTHS.map((b) => (
          <Booth key={b.id} b={b} palette={palette} rig={rig} />
        ))}
        <Centerpiece palette={palette} />
        <Visitors palette={palette} />
      </group>
    </group>
  );
}

/**
 * Hero ka 3D: matte "clay" expo hall. Mouse ke neeche booths uthte hain, scroll par hall ghoomta aur khulta hai,
 * theme badalne par saare rang narmi se naye ho jate hain. Spline URL set ho to Spline chalta hai.
 */
export default function HeroDiorama({ themeId, progress }) {
  const wrap = useRef(null);
  const visible = useInViewFlag(wrap);
  const [ok, setOk] = useState(false);
  const low = typeof window !== 'undefined' && isLowPower();
  const palette = PALETTES_3D[themeId] || PALETTES_3D.midnightLuxe;

  useEffect(() => {
    setOk(!prefersReducedMotion() && canUseWebGL());
  }, []);

  return (
    <div ref={wrap} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] opacity-55 lg:opacity-100">
      {ok && SPLINE_SCENES.hero && <SplineScene scene={SPLINE_SCENES.hero} />}
      {ok && !SPLINE_SCENES.hero && (!low || visible) && (
        <ThreeBoundary>
          <Canvas
            flat
            frameloop={visible ? 'always' : 'never'}
            dpr={low ? 1 : [1, 1.75]}
            camera={{ position: [11, 9.5, 11], fov: 26, near: 0.1, far: 80 }}
            gl={{ antialias: !low, alpha: true, powerPreference: low ? 'default' : 'high-performance' }}
            onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => { gl.domElement.style.visibility = 'hidden'; })}
            eventSource={document.body}
            eventPrefix="client"
            style={{ pointerEvents: 'none' }}
          >
            <TLight kind="ambientLight" color={palette.light.fill} intensity={1.1} />
            <TLight kind="directionalLight" color={palette.light.key} intensity={2.4} position={[6, 11, 5]} />
            <TLight kind="directionalLight" color={palette.accent} intensity={0.7} position={[-7, 4, -5]} />
            <Scene palette={palette} progress={progress} />
            <ContactShadows position={[0, -0.9, 0]} opacity={0.55} scale={22} blur={2.6} far={4} resolution={512} frames={low ? 1 : Infinity} color="#000000" />
          </Canvas>
        </ThreeBoundary>
      )}
    </div>
  );
}