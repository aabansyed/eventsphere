import { useEffect, useRef } from 'react';

// Approximate continent bounding boxes (lat, lon) to generate realistic dotted landmasses on the 3D globe
const LAND_PATCHES = [
  // North America
  { latMin: 25, latMax: 65, lonMin: -135, lonMax: -60, density: 0.72 },
  { latMin: 12, latMax: 28, lonMin: -105, lonMax: -80, density: 0.55 },
  // South America
  { latMin: -50, latMax: 10, lonMin: -78, lonMax: -36, density: 0.72 },
  // Europe
  { latMin: 36, latMax: 68, lonMin: -10, lonMax: 40, density: 0.75 },
  // Africa
  { latMin: -34, latMax: 35, lonMin: -16, lonMax: 48, density: 0.78 },
  // Asia
  { latMin: 12, latMax: 68, lonMin: 42, lonMax: 142, density: 0.76 },
  // Southeast Asia / Indonesia
  { latMin: -8, latMax: 15, lonMin: 95, lonMax: 135, density: 0.55 },
  // Australia
  { latMin: -38, latMax: -12, lonMin: 114, lonMax: 152, density: 0.72 },
];

function isLand(lat, lon) {
  for (const p of LAND_PATCHES) {
    if (lat >= p.latMin && lat <= p.latMax && lon >= p.lonMin && lon <= p.lonMax) {
      // Deterministic organic coastline noise
      const n =
        Math.sin(lat * 0.27 + lon * 0.19) * 0.5 +
        Math.cos(lat * 0.43 - lon * 0.31) * 0.5;
      if (n > 1 - p.density * 2) return true;
    }
  }
  return false;
}

export default function NoirModernBackdrop() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let angle = 0.85;

    // Precompute spherical points for crisp 60fps rendering
    const landPoints = [];
    const gridPoints = [];
    for (let lat = -76; lat <= 76; lat += 4.5) {
      for (let lon = -180; lon < 180; lon += 4.5) {
        const phi = (lat * Math.PI) / 180;
        const theta = (lon * Math.PI) / 180;
        const x = Math.cos(phi) * Math.sin(theta);
        const y = -Math.sin(phi);
        const z = Math.cos(phi) * Math.cos(theta);
        if (isLand(lat, lon)) {
          landPoints.push({ x, y, z });
        } else if (Math.abs(lat) % 18 < 4.5 && Math.abs(lon) % 18 < 4.5) {
          gridPoints.push({ x, y, z });
        }
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      // Position globe right-center like screenshot
      const cx = w >= 1024 ? w * 0.68 : w * 0.52;
      const cy = h * 0.48;
      const radius = Math.min(w, h) * (w >= 1024 ? 0.24 : 0.22);

      // Outer atmospheric halo
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.65, cx, cy, radius * 1.48);
      halo.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
      halo.addColorStop(0.55, 'rgba(30, 100, 240, 0.14)');
      halo.addColorStop(1, 'rgba(4, 9, 22, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.48, 0, Math.PI * 2);
      ctx.fill();

      // Inner translucent sphere body
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.28,
        cy - radius * 0.25,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      sphereGrad.addColorStop(0, 'rgba(130, 215, 255, 0.42)');
      sphereGrad.addColorStop(0.55, 'rgba(32, 118, 245, 0.30)');
      sphereGrad.addColorStop(0.88, 'rgba(14, 58, 160, 0.48)');
      sphereGrad.addColorStop(1, 'rgba(84, 198, 255, 0.68)');
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Sphere bright rim
      ctx.strokeStyle = 'rgba(120, 216, 255, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const tilt = 0.2;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      // Ocean latitude/longitude grid dots
      for (const p of gridPoints) {
        const rx = p.x * cosA + p.z * sinA;
        const rz0 = -p.x * sinA + p.z * cosA;
        const ry = p.y * cosT - rz0 * sinT;
        const rz = p.y * sinT + rz0 * cosT;
        if (rz > -0.1) {
          const alpha = Math.max(0.06, (rz + 0.1) * 0.22);
          ctx.fillStyle = `rgba(110, 200, 255, ${alpha})`;
          ctx.fillRect(cx + rx * radius, cy + ry * radius, 1.3, 1.3);
        }
      }

      // Glowing continent dots
      for (const p of landPoints) {
        const rx = p.x * cosA + p.z * sinA;
        const rz0 = -p.x * sinA + p.z * cosA;
        const ry = p.y * cosT - rz0 * sinT;
        const rz = p.y * sinT + rz0 * cosT;
        if (rz > 0) {
          const alpha = 0.28 + rz * 0.7;
          ctx.fillStyle = `rgba(186, 236, 255, ${alpha})`;
          ctx.beginPath();
          ctx.arc(cx + rx * radius, cy + ry * radius, rz > 0.5 ? 1.85 : 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Tilted glowing orbital light rings around the globe
      const rings = [
        { rx: radius * 1.56, ry: radius * 0.36, rot: -0.24, opacity: 0.72, nodeOffset: 0.4 },
        { rx: radius * 1.38, ry: radius * 0.3, rot: 0.34, opacity: 0.55, nodeOffset: 2.3 },
        { rx: radius * 1.72, ry: radius * 0.4, rot: 0.06, opacity: 0.32, nodeOffset: 4.1 },
      ];

      rings.forEach((r, idx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(r.rot);
        ctx.strokeStyle = `rgba(102, 206, 255, ${r.opacity})`;
        ctx.lineWidth = idx === 0 ? 1.8 : 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, r.rx, r.ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Orbiting bright satellite node
        const nodeT = angle * (idx % 2 === 0 ? 1.6 : -1.2) + r.nodeOffset;
        const nx = Math.cos(nodeT) * r.rx;
        const ny = Math.sin(nodeT) * r.ry;
        const nodeGlow = ctx.createRadialGradient(nx, ny, 0, nx, ny, 10);
        nodeGlow.addColorStop(0, 'rgba(255,255,255,0.95)');
        nodeGlow.addColorStop(0.35, 'rgba(88, 204, 255, 0.75)');
        nodeGlow.addColorStop(1, 'rgba(88, 204, 255, 0)');
        ctx.fillStyle = nodeGlow;
        ctx.beginPath();
        ctx.arc(nx, ny, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      angle += 0.0022;
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const buildings = [
    { x: 640, w: 32, h: 170 },
    { x: 678, w: 42, h: 245 },
    { x: 726, w: 28, h: 155 },
    { x: 760, w: 46, h: 290 },
    { x: 814, w: 34, h: 205 },
    { x: 856, w: 50, h: 335 },
    { x: 1185, w: 44, h: 260 },
    { x: 1236, w: 52, h: 350 },
    { x: 1296, w: 38, h: 225 },
    { x: 1342, w: 56, h: 390 },
    { x: 1406, w: 42, h: 270 },
    { x: 1456, w: 60, h: 310 },
    { x: 1524, w: 48, h: 215 },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none bg-[#040916]">
      {/* Deep midnight atmospheric radial gradients */}
      <div
        className="absolute -top-24 left-[18%] w-[680px] h-[540px] rounded-full opacity-50 blur-[130px]"
        style={{
          background: 'radial-gradient(circle, rgba(25,95,220,0.34) 0%, rgba(4,9,22,0) 70%)',
        }}
      />
      <div
        className="absolute top-[18%] right-[12%] w-[640px] h-[580px] rounded-full opacity-75 blur-[110px]"
        style={{
          background: 'radial-gradient(circle, rgba(46,162,255,0.34) 0%, rgba(4,9,22,0) 72%)',
        }}
      />

      {/* City Skyline Silhouette, Circular Pedestal & Sweeping Blue Waves */}
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="nm-skyline" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#122C5E" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#040B1B" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="nm-wave-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0A1E46" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#051129" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#030816" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="nm-wave-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
            <stop offset="35%" stopColor="#38BDF8" stopOpacity="0.55" />
            <stop offset="70%" stopColor="#60A5FA" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.15" />
          </linearGradient>
          <radialGradient id="nm-pedestal-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#58C8FF" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#1D68EC" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#040916" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Skyline horizon glow */}
        <rect x="600" y="540" width="980" height="220" fill="url(#nm-pedestal-glow)" opacity="0.22" />

        {/* Skyscraper City Silhouette */}
        <g opacity="0.78">
          {buildings.map((b, idx) => {
            const topY = 740 - b.h;
            return (
              <g key={idx}>
                <rect
                  x={b.x}
                  y={topY}
                  width={b.w}
                  height={b.h}
                  fill="url(#nm-skyline)"
                  stroke="#2B64C8"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
                {/* Subtle lit office window rows */}
                {Array.from({ length: Math.floor(b.h / 24) }).map((_, rIdx) => (
                  <rect
                    key={rIdx}
                    x={b.x + 6}
                    y={topY + 14 + rIdx * 22}
                    width={b.w - 12}
                    height="2"
                    fill="#7CC8FF"
                    opacity={((idx + rIdx) % 3 === 0 ? 0.35 : 0.12)}
                  />
                ))}
              </g>
            );
          })}
        </g>

        {/* Circular Hologram Pedestal Platform under the Globe */}
        <g transform="translate(1088, 725)">
          <ellipse cx="0" cy="0" rx="285" ry="48" fill="url(#nm-pedestal-glow)" opacity="0.7" />
          <ellipse cx="0" cy="4" rx="220" ry="34" fill="#06122B" stroke="#48B8FF" strokeOpacity="0.6" strokeWidth="2" />
          <ellipse cx="0" cy="14" rx="236" ry="38" fill="none" stroke="#2874F0" strokeOpacity="0.45" strokeWidth="3" />
          <ellipse cx="0" cy="-2" rx="145" ry="20" fill="#0B2252" stroke="#80D8FF" strokeOpacity="0.75" strokeWidth="1.6" />
        </g>

        {/* Sweeping Diagonal Glossy Midnight-Blue Waves (matching screenshot foreground) */}
        <path
          d="M-60 220 C240 280, 440 520, 740 725 C980 885, 1340 845, 1650 700 L1650 930 L-60 930 Z"
          fill="url(#nm-wave-fill)"
          opacity="0.82"
        />
        <path
          d="M-60 220 C240 280, 440 520, 740 725 C980 885, 1340 845, 1650 700"
          stroke="url(#nm-wave-stroke)"
          strokeWidth="2.4"
          fill="none"
          opacity="0.8"
        />
        <path
          d="M180 905 C560 800, 940 865, 1620 655"
          stroke="url(#nm-wave-stroke)"
          strokeWidth="1.5"
          fill="none"
          opacity="0.45"
        />
      </svg>

      {/* Interactive Animated 3D Holographic Globe Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Left-Side Readability Mask */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(4,9,22,0.95) 0%, rgba(4,9,22,0.78) 32%, rgba(4,9,22,0.28) 52%, rgba(4,9,22,0.06) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-28"
        style={{
          background: 'linear-gradient(to top, #040916 0%, rgba(4,9,22,0.5) 55%, transparent 100%)',
        }}
      />
    </div>
  );
}
