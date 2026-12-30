import { Html, RoundedBox } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { BOOTHS } from './boothData';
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

const SIZES = { available: 0.95, reserved: 1.08, booked: 1.2 };

// step 3: har booked chair ka mehmaan aisle se chal kar aata hai aur baith jata hai
const GUESTS = BOOTHS.filter((b) => b.status === 'booked');
const SHIRTS = ['#e9edf5', '#477bff', '#42d6c5', '#d4af37', '#c0267e'];
// click ki hui seats: chair upar, banda neeche
const toggle = (set, id) => (set.has(id) ? set.delete(id) : set.add(id));
const WALK = 2.6; // chalne ki raftaar

function Person({ shirt, setRef, onClick, children }) {
  return (
    <group ref={setRef} visible={false} onClick={onClick}>
      <mesh position={[0, 0.55, 0]}><capsuleGeometry args={[0.14, 0.22, 4, 10]} /><meshStandardMaterial color={shirt} roughness={0.6} /></mesh>
      <mesh position={[0, 0.94, 0]}><sphereGeometry args={[0.13, 14, 14]} /><meshStandardMaterial color="#e8c4a0" roughness={0.7} /></mesh>
      {[-0.08, 0.08].map((x) => (
        <group key={x} position={[x, 0.34, 0]}>
          <mesh position={[0, -0.16, 0]}><capsuleGeometry args={[0.055, 0.22, 3, 8]} /><meshStandardMaterial color="#222a3d" /></mesh>
        </group>
      ))}
      {children}
    </group>
  );
}

function Guests({ progress, lifted }) {
  const drop = useRef([]);
  const people = useRef([]);
  const time = useRef(0);
  useFrame((state, dt) => {
    // step 3 se wapas upar jao to mehmaan reset, dobara aao to phir se chal kar aayen
    time.current = progress.current > 0.68 ? time.current + Math.min(dt, 0.05) : 0;
    GUESTS.forEach((b, i) => {
      const g = people.current[i];
      if (!g) return;
      const walked = (time.current - i * 0.35) * WALK;
      g.visible = walked > 0;
      if (!g.visible) return;
      // raasta: darwaza -> beech wali aisle -> chair ke saamne wali gali -> chair
      const lane = b.z + 0.62;
      const path = [[0, 5.6], [0, lane], [b.x, lane], [b.x, b.z]];
      let left = walked;
      let seg = 0;
      let len = 0;
      for (; seg < 3; seg += 1) {
        len = Math.hypot(path[seg + 1][0] - path[seg][0], path[seg + 1][1] - path[seg][1]);
        if (left < len) break;
        left -= len;
      }
      const sitting = seg === 3;
      const [x0, z0] = path[Math.min(seg, 2)];
      const [x1, z1] = path[Math.min(seg + 1, 3)];
      const t = sitting ? 1 : left / (len || 1);
      const sit = sitting ? clamp01(left / 0.8) : 0;
      g.position.set(x0 + (x1 - x0) * t, sitting ? 0.28 * sit : Math.abs(Math.sin(walked * 6)) * 0.05, z0 + (z1 - z0) * t);
      drop.current[i] = THREE.MathUtils.damp(drop.current[i] || 0, lifted.current.has(b.id) ? 1 : 0, 6, dt);
      g.position.y -= drop.current[i] * 1.6;
      g.scale.setScalar(Math.max(1 - drop.current[i], 0.001));
      // chalte waqt raaste ki taraf, baithne par saamne
      g.rotation.y = sitting ? 0 : Math.atan2(x1 - x0, z1 - z0);
      const legs = g.children.slice(2, 4);
      legs.forEach((leg, n) => {
        leg.rotation.x = sitting ? -1.45 * sit : Math.sin(walked * 6 + n * Math.PI) * 0.6;
      });
    });
  });
  return GUESTS.map((b, i) => <Person key={b.id} shirt={SHIRTS[i % SHIRTS.length]} setRef={(el) => { people.current[i] = el; }} onClick={(e) => { e.stopPropagation(); toggle(lifted.current, b.id); }} />);
}

// ---------- expo ka traffic: chalte, baatein karte aur seat dhoondte log ----------
const CHATS = [
  { at: [0, 3.9], lines: [['Which event is this?', 'The Tech & Innovation Expo!'], ['When does it start?', 'At 10 AM, in this hall.']] },
  { at: [-5.6, 0], lines: [['Where do I get my seat?', 'Check the number on your ticket.'], ['Is this seat free?', 'Green ones are available.']] },
  { at: [4.6, 0], lines: [['Where is the registration desk?', 'Near the main entrance.'], ['Can I get my ticket by email?', 'Yes, from your dashboard.']] },
];
const WALKERS = Array.from({ length: 16 }, (_, i) => ({ across: i % 2 === 0, offset: (i * 0.6180339) % 1, speed: 0.045 + (i % 5) * 0.012, side: ((i % 3) - 1) * 0.3 }));
const SEEKERS = [{ x: 0, z: -3.6, text: 'Where is seat B4?' }, { x: -2.9, z: 0, text: 'Row C... which side?' }];
const BUBBLE = 'whitespace-nowrap rounded-xl px-2 py-1 text-[11px] font-semibold text-zinc-900 shadow-lg transition-opacity duration-300';

// sawal safed, jawab peela
function Bubble({ setRef, answer }) {
  return (
    <Html position={[0, 1.45, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
      <div ref={setRef} className={`${BUBBLE} ${answer ? 'bg-yellow-300' : 'bg-white'}`} style={{ opacity: 0 }} />
    </Html>
  );
}

const say = (el, text) => {
  if (!el) return;
  if (text && el.textContent !== text) el.textContent = text;
  el.style.opacity = text ? 1 : 0;
};

function Traffic({ progress }) {
  const walkers = useRef([]);
  const talkers = useRef([]);
  const seekers = useRef([]);
  const bubbles = useRef({});

  useFrame(({ clock }) => {
    const heat = smooth(0.62, 0.9, progress.current);
    const t = clock.elapsedTime;
    const show = (g) => {
      g.visible = heat > 0.02;
      g.scale.setScalar(heat);
    };

    WALKERS.forEach((w, i) => {
      const g = walkers.current[i];
      if (!g) return;
      show(g);
      const length = w.across ? 16.4 : 10.4;
      const way = i % 4 < 2 ? 1 : -1;
      const move = (((w.offset + t * w.speed) % 1) * length - length / 2) * way;
      g.position.set(w.across ? move : w.side, Math.abs(Math.sin(t * 6 + i)) * 0.05, w.across ? w.side : move);
      g.rotation.y = w.across ? (way * Math.PI) / 2 : way > 0 ? 0 : Math.PI;
      g.children.slice(2, 4).forEach((leg, n) => { leg.rotation.x = Math.sin(t * 6 + i + n * Math.PI) * 0.6; });
    });

    CHATS.forEach((chat, i) => {
      // bari bari: sawal, phir jawab, phir chup
      const clockTime = t + i * 2.3;
      const step = clockTime % 7;
      const [question, answer] = chat.lines[Math.floor(clockTime / 7) % chat.lines.length];
      [0, 1].forEach((n) => {
        const g = talkers.current[i * 2 + n];
        if (!g) return;
        show(g);
        g.position.set(chat.at[0] + (n ? 0.42 : -0.42), 0, chat.at[1]);
        g.rotation.y = n ? -Math.PI / 2 : Math.PI / 2;
      });
      say(bubbles.current[`q${i}`], heat > 0.6 && step < 3 ? question : '');
      say(bubbles.current[`a${i}`], heat > 0.6 && step >= 3 && step < 6 ? answer : '');
    });

    SEEKERS.forEach((seeker, i) => {
      const g = seekers.current[i];
      if (!g) return;
      show(g);
      g.position.set(seeker.x, 0, seeker.z);
      g.rotation.y = Math.sin(t * 1.3 + i * 2) * 1.4; // idhar udhar dekhna
      say(bubbles.current[`s${i}`], heat > 0.6 && (t + i * 3) % 6 < 2.5 ? seeker.text : '');
    });
  });

  const bubble = (key) => <Bubble answer={key.startsWith('a')} setRef={(el) => { bubbles.current[key] = el; }} />;
  return (
    <group>
      {WALKERS.map((w, i) => <Person key={`w${i}`} shirt={SHIRTS[i % SHIRTS.length]} setRef={(el) => { walkers.current[i] = el; }} />)}
      {CHATS.map((chat, i) => [0, 1].map((n) => (
        <Person key={`c${i}${n}`} shirt={SHIRTS[(i * 2 + n) % SHIRTS.length]} setRef={(el) => { talkers.current[i * 2 + n] = el; }}>
          {bubble(`${n ? 'a' : 'q'}${i}`)}
        </Person>
      )))}
      {SEEKERS.map((seeker, i) => (
        <Person key={seeker.text} shirt={SHIRTS[(i + 3) % SHIRTS.length]} setRef={(el) => { seekers.current[i] = el; }}>
          {bubble(`s${i}`)}
        </Person>
      ))}
    </group>
  );
}

function Booths({ progress, palette, lifted }) {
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
  // saari chairs ek hi shapes share karti hain (performance ke liye)
  const geo = useMemo(
    () => ({
      seat: new RoundedBoxGeometry(0.72, 0.24, 0.66, 3, 0.1),
      back: new RoundedBoxGeometry(0.72, 0.8, 0.2, 3, 0.09),
      arm: new RoundedBoxGeometry(0.12, 0.34, 0.66, 2, 0.04),
      cap: new RoundedBoxGeometry(0.16, 0.08, 0.72, 2, 0.035),
      leg: new THREE.CylinderGeometry(0.045, 0.03, 0.16, 10),
      button: new THREE.SphereGeometry(0.028, 8, 8),
      base: new THREE.BoxGeometry(1, 1, 1),
    }),
    [],
  );
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: '#4a2818', roughness: 0.45, metalness: 0.15 }), []);
  const leather = useMemo(
    () => BOOTHS.map((b) => new THREE.MeshStandardMaterial({ color: palette.status[b.status], roughness: 0.42, metalness: 0.08 })),
    [], // rang useFrame mein theme ke saath badalta hai
  );
  const chairs = useRef([]);

  useFrame((state, dt) => {
    const p = progress.current;
    const t = state.clock.elapsedTime;
    const rise = smooth(0.1, 0.5, p);
    const heat = smooth(0.62, 0.9, p);
    const k = 1 - Math.exp(-5 * dt);

    BOOTHS.forEach((b, i) => {
      const base = meshes.current[i];
      const chair = chairs.current[i];
      if (!base || !chair) return;
      const dist = Math.hypot(b.x, b.z);
      const local = clamp01(rise * 1.7 - dist * 0.07);
      const up = local * local * (3 - 2 * local);
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 - dist * 0.9);
      // step 1: sirf flat rangeen tiles. step 2: tile se chair ghoom kar bahar aati hai
      // step 3: lehar ke saath chairs uchhalti aur mudti hain
      const over = 1 + Math.sin(up * Math.PI) * 0.25; // thora bara ho kar wapas
      const size = SIZES[b.status] * up * over * (hover.current === i ? 1.2 : 1);
      chair.visible = up > 0.01;
      chair.scale.setScalar(THREE.MathUtils.damp(chair.scale.x, size, 8, dt));
      const free = b.status === 'booked' ? 0 : heat; // booked chair par log baithte hain, wo hilti nahi
      chair.rotation.y = (1 - up) * Math.PI * 2 + free * Math.sin(t * 1.8 - dist) * 0.35;
      chair.position.y = 0.08 + free * pulse * pulse * 0.25 + (hover.current === i ? 0.3 : 0);
      chair.userData.lift = THREE.MathUtils.damp(chair.userData.lift || 0, lifted.current.has(b.id) ? 1.1 : 0, 6, dt);
      chair.position.y += chair.userData.lift;
      leather[i].color.lerp(targets[b.status], k);
      leather[i].emissive.copy(bone).multiplyScalar(heat * 0.12 * pulse + (hover.current === i ? 0.18 : 0));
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
        <group
          key={b.id}
          position={[b.x, 0, b.z]}
          onPointerOver={(e) => {
            e.stopPropagation();
            hover.current = i;
          }}
          onClick={(e) => {
            e.stopPropagation();
            toggle(lifted.current, b.id);
          }}
          onPointerOut={() => {
            hover.current = -1;
          }}
        >
          <mesh ref={(el) => { meshes.current[i] = el; }} geometry={geo.base} material={leather[i]} position={[0, 0.04, 0]} scale={[0.9, 0.07, 0.9]} />
          <group ref={(el) => { chairs.current[i] = el; }} scale={0}>
            {[-0.3, 0.3].map((x) => [-0.24, 0.24].map((z) => <mesh key={`${x}${z}`} geometry={geo.leg} material={wood} position={[x, 0.08, z]} />))}
            <mesh geometry={geo.seat} material={leather[i]} position={[0, 0.28, 0.03]} />
            <mesh geometry={geo.back} material={leather[i]} position={[0, 0.7, -0.3]} rotation={[-0.12, 0, 0]} />
            {[-0.18, 0, 0.18].map((x) => [0.66, 0.86].map((y) => <mesh key={`${x}${y}`} geometry={geo.button} material={wood} position={[x, y, -0.19 - (y - 0.7) * 0.12]} />))}
            {[-0.4, 0.4].map((x) => (
              <group key={x}>
                <mesh geometry={geo.arm} material={leather[i]} position={[x, 0.36, 0]} />
                <mesh geometry={geo.cap} material={wood} position={[x, 0.56, 0.02]} />
              </group>
            ))}
          </group>
        </group>
      ))}
    </group>
  );
}

/** 3D expo floor: scroll `progress` (0 se 1) se booths uthte hain aur camera ghoomta hai. Matte clay look. */
export default function BoothScene({ progress, themeId, frameloop = 'always', low = false, onLost }) {
  const palette = PALETTES_3D[themeId] || PALETTES_3D.midnightLuxe;
  const lifted = useRef(new Set());
  return (
    <Canvas
      flat
      frameloop={frameloop}
      dpr={low ? 1 : [1, 1.6]}
      camera={{ position: CAMS[0].toArray(), fov: 38 }}
      gl={{ antialias: !low, alpha: true, powerPreference: low ? 'default' : 'high-performance' }}
      onCreated={({ gl }) => {
        const el = gl.domElement;
        el.addEventListener('webglcontextlost', () => {
          // unmount par bhi ye event aata hai, tab element page par nahi hota
          if (!el.isConnected) return;
          el.style.visibility = 'hidden';
          setTimeout(() => onLost?.(), 800);
        });
      }}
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
      <Booths progress={progress} palette={palette} lifted={lifted} />
      <Guests progress={progress} lifted={lifted} />
      <Traffic progress={progress} />
    </Canvas>
  );
}