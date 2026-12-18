import { RoundedBox } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { BOOTHS, HEIGHTS } from './boothData';
import { Matte, TLight } from './Matte';
import { PALETTES_3D } from './palette3d';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Camera ke 3 padaav (scroll ke saath ek se doosre par jata hai)
const CAMS = [new THREE.Vector3(0, 12.5, 7.5), new THREE.Vector3(8.5, 6.5, 8.5), new THREE.Vector3(-8, 3.4, 7)];
const LOOK = new THREE.Vector3(0, 0.3, 0);

function Booths({ progress, palette }) {
  const meshes = useRef([]);
  const hover = useRef(-1);
  const camPos = useMemo(() => new THREE.Vector3(), []);
  const targets = useMemo(
    () => ({
      available: new THREE.Color(palette.status.available),
      reserved: new THREE.Color(palette.status.reserved),
      booked: new THREE.Color(palette.status.booked),
    }),
    [palette],
  );
  const bone = useMemo(() => new THREE.Color(palette.sphere), [palette]);
  const cur = useRef(BOOTHS.map((b) => new THREE.Color(palette.status[b.status])));

  useFrame((state, dt) => {
    const p = progress.current;
    const t = state.clock.elapsedTime;
    const rise = smooth(0.1, 0.5, p);
    const heat = smooth(0.62, 0.9, p);
    const k = 1 - Math.exp(-5 * dt);

    BOOTHS.forEach((b, i) => {
      const m = meshes.current[i];
      if (!m) return;
      const dist = Math.hypot(b.x, b.z);
      const local = clamp01(rise * 1.7 - dist * 0.07);
      let h = 0.08 + (HEIGHTS[b.status] - 0.08) * (local * local * (3 - 2 * local));
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 - dist * 0.9);
      // "crowd flow": booth halka sa dhadakta hai aur rang thoda khil jata hai (glow nahi, matte tint)
      h *= 1 + heat * 0.12 * pulse;
      if (hover.current === i) h += 0.4;
      m.scale.y = THREE.MathUtils.damp(m.scale.y, h, 8, dt);
      m.position.y = m.scale.y / 2;
      cur.current[i].lerp(targets[b.status], k);
      m.material.color.copy(cur.current[i]).lerp(bone, heat * 0.3 * pulse + (hover.current === i ? 0.3 : 0));
    });

    const seg = p < 0.5 ? 0 : 1;
    const kk = smooth(0, 1, seg === 0 ? p / 0.5 : (p - 0.5) / 0.5);
    camPos.copy(CAMS[seg]).lerp(CAMS[seg + 1], kk);
    state.camera.position.lerp(camPos, 1 - Math.exp(-4 * dt));
    state.camera.lookAt(LOOK);
  });

  return (
    <group>
      {BOOTHS.map((b, i) => (
        <RoundedBox
          key={b.id}
          ref={(el) => {
            meshes.current[i] = el;
          }}
          args={[0.85, 1, 0.85]}
          radius={0.07}
          smoothness={3}
          position={[b.x, 0.04, b.z]}
          scale={[1, 0.08, 1]}
          onPointerOver={(e) => {
            e.stopPropagation();
            hover.current = i;
          }}
          onPointerOut={() => {
            hover.current = -1;
          }}
        >
          <meshStandardMaterial color={palette.status[b.status]} roughness={0.92} metalness={0} />
        </RoundedBox>
      ))}
    </group>
  );
}

/** 3D expo floor: scroll `progress` (0 se 1) se booths uthte hain aur camera ghoomta hai. Matte clay look. */
export default function BoothScene({ progress, themeId, frameloop = 'always', low = false }) {
  const palette = PALETTES_3D[themeId] || PALETTES_3D.midnightLuxe;
  return (
    <Canvas
      flat
      frameloop={frameloop}
      dpr={low ? 1 : [1, 1.6]}
      camera={{ position: CAMS[0].toArray(), fov: 38 }}
      gl={{ antialias: !low, alpha: true, powerPreference: 'high-performance' }}
    >
      <TLight kind="ambientLight" color={palette.light.fill} intensity={1.15} />
      <TLight kind="directionalLight" color={palette.light.key} intensity={2.3} position={[6, 10, 4]} />
      <TLight kind="directionalLight" color={palette.accent} intensity={0.7} position={[-7, 4, -4]} />
      <RoundedBox args={[17.5, 0.5, 11.4]} radius={0.2} smoothness={4} position={[0, -0.27, 0]}>
        <Matte color={palette.floor} />
      </RoundedBox>
      <mesh position={[0, 0.005, 0]}>
        <boxGeometry args={[17, 0.03, 1.1]} />
        <Matte color={palette.strip} />
      </mesh>
      <mesh position={[0, 0.005, 0]}>
        <boxGeometry args={[1.1, 0.03, 10.8]} />
        <Matte color={palette.strip} />
      </mesh>
      <Booths progress={progress} palette={palette} />
    </Canvas>
  );
}