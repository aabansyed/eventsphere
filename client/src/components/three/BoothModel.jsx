import { RoundedBox } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { canUseWebGL, isLowPower, prefersReducedMotion } from '../../lib/gsap';
import { Matte, TLight } from './Matte';
import { PALETTES_3D } from './palette3d';
import ThreeBoundary from './ThreeBoundary';
import useInViewFlag from './useInViewFlag';

/** '6x6m Island' -> 'island', '6x3m Corner' -> 'corner', baaki -> 'standard' */
export const boothKind = (size = '') => {
  const s = String(size).toLowerCase();
  if (s.includes('island')) return 'island';
  if (s.includes('corner')) return 'corner';
  return 'standard';
};

const hash = (str = '') => [...String(str)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

const easeOutBack = (x) => {
  const c1 = 1.6;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

/** Har hissa apni baari par zameen se ubharta hai (staged build-up). */
function Rise({ delay = 0, from = 'scale', children, ...rest }) {
  const ref = useRef(null);
  const t0 = useRef(null);
  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    if (t0.current === null) t0.current = state.clock.elapsedTime;
    const raw = (state.clock.elapsedTime - t0.current - delay) / 0.65;
    const k = Math.min(1, Math.max(0, raw));
    const e = k >= 1 ? 1 : easeOutBack(k);
    if (from === 'drop') {
      g.position.y = (1 - e) * 1.2 + (rest.position?.[1] || 0) * 0;
      g.scale.setScalar(Math.max(0.0001, k));
    } else {
      g.scale.set(Math.max(0.0001, e), Math.max(0.0001, e), Math.max(0.0001, e));
    }
  });
  return (
    <group ref={ref} {...rest}>
      {children}
    </group>
  );
}

function Floater({ shape, color, y = 1.1, size = 0.3, speed = 1 }) {
  const ref = useRef(null);
  useFrame((state, dt) => {
    const m = ref.current;
    if (!m) return;
    m.rotation.y += dt * 0.9 * speed;
    m.rotation.x += dt * 0.4 * speed;
    m.position.y = y + Math.sin(state.clock.elapsedTime * 1.6 * speed) * 0.07;
  });
  return (
    <mesh ref={ref} position={[0, y, 0]}>
      {shape === 0 && <icosahedronGeometry args={[size, 0]} />}
      {shape === 1 && <octahedronGeometry args={[size * 1.1, 0]} />}
      {shape === 2 && <torusKnotGeometry args={[size * 0.7, size * 0.22, 80, 10]} />}
      {shape === 3 && <dodecahedronGeometry args={[size, 0]} />}
      {shape === 4 && <coneGeometry args={[size * 0.9, size * 1.8, 5]} />}
      <Matte color={color} roughness={0.55} />
    </mesh>
  );
}

function Plinth({ color, accent, shape, position = [0, 0, 0], h = 0.55, r = 0.38 }) {
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[r, r * 1.12, h, 28]} />
        <Matte color={color} />
      </mesh>
      <Floater shape={shape} color={accent} y={h + 0.4} size={0.26} />
    </group>
  );
}

function Sign({ color, w = 1.5, position }) {
  return (
    <group position={position}>
      <RoundedBox args={[w, 0.34, 0.08]} radius={0.04} smoothness={3}>
        <Matte color={color} roughness={0.5} />
      </RoundedBox>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (w / 2 - 0.12), 0.34, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.36, 6]} />
          <meshStandardMaterial color="#888" />
        </mesh>
      ))}
    </group>
  );
}

function Island({ p, v, status }) {
  const wall = p.booths[v.c1];
  const alt = p.booths[v.c2];
  const accent = p.booths[v.c3];
  return (
    <group>
      <Rise delay={0}>
        <RoundedBox args={[3.4, 0.1, 3.4]} radius={0.04} position={[0, 0.05, 0]}>
          <Matte color={p.strip} />
        </RoundedBox>
      </Rise>
      {[[-1.55, -1.55], [1.55, -1.55], [-1.55, 1.55], [1.55, 1.55]].map(([x, z], i) => (
        <Rise key={i} delay={0.15 + i * 0.09} position={[x, 0, z]}>
          <mesh position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.09, 0.11, 1.8, 14]} />
            <Matte color={wall} />
          </mesh>
        </Rise>
      ))}
      <Rise delay={0.55}>
        <mesh position={[0, 1.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.55, 0.05, 10, 64]} />
          <Matte color={alt} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.85, 0]}>
          <boxGeometry args={[3.1, 0.05, 0.05]} />
          <Matte color={alt} />
        </mesh>
        <mesh position={[0, 1.85, 0]}>
          <boxGeometry args={[0.05, 0.05, 3.1]} />
          <Matte color={alt} />
        </mesh>
      </Rise>
      <Rise delay={0.75} from="drop">
        <Sign color={p.status[status]} w={1.4} position={[0, 1.5, 0]} />
      </Rise>
      <Rise delay={0.35}>
        <Plinth color={wall} accent={accent} shape={v.shape} />
      </Rise>
      {[[-1.1, 0.9], [1.1, 0.9]].map(([x, z], i) => (
        <Rise key={i} delay={0.5 + i * 0.12} position={[x, 0, z]}>
          <RoundedBox args={[0.9, 0.55, 0.38]} radius={0.04} position={[0, 0.375, 0]}>
            <Matte color={alt} />
          </RoundedBox>
        </Rise>
      ))}
      <Rise delay={0.8}>
        <Plinth color={alt} accent={wall} shape={(v.shape + 2) % 5} position={[-1.1, 0, -0.95]} h={0.4} r={0.26} />
      </Rise>
    </group>
  );
}

function Corner({ p, v, status }) {
  const wall = p.booths[v.c1];
  const alt = p.booths[v.c2];
  const accent = p.booths[v.c3];
  return (
    <group position={[0.2, 0, 0.1]}>
      <Rise delay={0}>
        <RoundedBox args={[3.4, 0.1, 2.2]} radius={0.04} position={[0, 0.05, 0]}>
          <Matte color={p.strip} />
        </RoundedBox>
      </Rise>
      <Rise delay={0.15}>
        <RoundedBox args={[3.4, 1.9, 0.1]} radius={0.03} position={[0, 1.0, -1.0]}>
          <Matte color={wall} />
        </RoundedBox>
      </Rise>
      <Rise delay={0.3}>
        <RoundedBox args={[0.1, 1.9, 2.0]} radius={0.03} position={[-1.65, 1.0, 0]}>
          <Matte color={alt} />
        </RoundedBox>
      </Rise>
      <Rise delay={0.45}>
        <RoundedBox args={[1.5, 0.6, 0.45]} radius={0.05} position={[0.7, 0.4, 0.55]}>
          <Matte color={alt} />
        </RoundedBox>
      </Rise>
      <Rise delay={0.6} from="drop">
        <Sign color={p.status[status]} w={1.3} position={[0.1, 1.55, -0.9]} />
      </Rise>
      <Rise delay={0.55}>
        <Plinth color={wall} accent={accent} shape={v.shape} position={[-0.8, 0, -0.1]} />
      </Rise>
      <Rise delay={0.7}>
        <mesh position={[1.45, 0.95, -0.9]}>
          <boxGeometry args={[0.45, 1.5, 0.04]} />
          <Matte color={accent} />
        </mesh>
      </Rise>
    </group>
  );
}

function Standard({ p, v, status }) {
  const wall = p.booths[v.c1];
  const alt = p.booths[v.c2];
  const accent = p.booths[v.c3];
  return (
    <group>
      <Rise delay={0}>
        <RoundedBox args={[2.2, 0.1, 2.2]} radius={0.04} position={[0, 0.05, 0]}>
          <Matte color={p.strip} />
        </RoundedBox>
      </Rise>
      <Rise delay={0.15}>
        <RoundedBox args={[2.2, 1.5, 0.1]} radius={0.03} position={[0, 0.85, -1.0]}>
          <Matte color={wall} />
        </RoundedBox>
      </Rise>
      <Rise delay={0.35}>
        <RoundedBox args={[1.2, 0.55, 0.4]} radius={0.05} position={[0, 0.375, 0.55]}>
          <Matte color={alt} />
        </RoundedBox>
      </Rise>
      <Rise delay={0.5}>
        <Plinth color={wall} accent={accent} shape={v.shape} position={[0.65, 0, -0.35]} h={0.45} r={0.3} />
      </Rise>
      <Rise delay={0.65} from="drop">
        <Sign color={p.status[status]} w={1.1} position={[0, 1.38, -0.9]} />
      </Rise>
    </group>
  );
}

function Stage({ kind, boothId, status, still }) {
  const { themeId } = useTheme();
  const p = PALETTES_3D[themeId] || PALETTES_3D.midnightLuxe;
  const root = useRef(null);
  const h = hash(boothId);
  const v = { c1: h % 5, c2: (h >> 3) % 5 === h % 5 ? ((h >> 3) + 1) % 5 : (h >> 3) % 5, c3: (h >> 6) % 5, shape: (h >> 2) % 5 };
  const key = String(status || 'Available').toLowerCase();

  useFrame((state, dt) => {
    const g = root.current;
    if (!g) return;
    const px = state.pointer.x;
    const py = state.pointer.y;
    const base = still ? 0.6 : state.clock.elapsedTime * 0.35;
    g.rotation.y = base + px * 0.5;
    g.rotation.x = -py * 0.12;
    g.position.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.04 * (still ? 0 : 1);
    void dt;
  });

  const scale = kind === 'island' ? 0.85 : kind === 'corner' ? 0.95 : 1.15;
  return (
    <>
      <TLight kind="ambientLight" color={p.light.key} intensity={0.8} />
      <TLight kind="directionalLight" color={p.light.key} intensity={2.1} position={[4, 6, 3]} />
      <TLight kind="pointLight" color={p.accent} intensity={6} position={[-3, 2, 3]} distance={10} />
      <group ref={root} scale={scale}>
        {kind === 'island' && <Island p={p} v={v} status={key} />}
        {kind === 'corner' && <Corner p={p} v={v} status={key} />}
        {kind === 'standard' && <Standard p={p} v={v} status={key} />}
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <ringGeometry args={[2.2, 2.26, 72]} />
        <meshBasicMaterial color={p.accent} transparent opacity={0.45} />
      </mesh>
    </>
  );
}

function Fallback({ kind, boothId }) {
  return (
    <div className="bm-fallback" aria-hidden="true">
      <b>{boothId}</b>
      <span>{kind}</span>
    </div>
  );
}

/**
 * Booth ka alag-alag 3D model. kind (island / corner / standard) aur booth id se design badalta hai,
 * isliye har booth chunne par alag cheez dikhti hai. key={boothId} se build-up animation dubara chalti hai.
 */
export default function BoothModel({ boothId, size, status = 'Available', className = '' }) {
  const wrap = useRef(null);
  const visible = useInViewFlag(wrap);
  const kind = boothKind(size);
  const reduce = prefersReducedMotion();
  const ok = canUseWebGL();

  return (
    <div ref={wrap} className={`bm-wrap ${className}`}>
      {ok ? (
        <ThreeBoundary fallback={<Fallback kind={kind} boothId={boothId} />}>
          <Canvas
            key={boothId}
            dpr={isLowPower() ? 1 : [1, 1.75]}
            camera={{ position: [4.4, 3.4, 5.4], fov: 36 }}
            gl={{ antialias: true, alpha: true }}
            frameloop={visible ? 'always' : 'never'}
            flat
          >
            <Stage kind={kind} boothId={boothId} status={status} still={reduce} />
          </Canvas>
        </ThreeBoundary>
      ) : (
        <Fallback kind={kind} boothId={boothId} />
      )}
    </div>
  );
}