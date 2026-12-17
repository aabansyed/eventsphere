import Img from '../common/Img';

export default function NoirModernBackdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none bg-[#0B1220]">
      {/* Real Global Exhibition Skyline Photography */}
      <Img
        loading="eager"
        src="/images/hero-globe-skyline.jpg"
        alt=""
        className="absolute right-0 top-0 h-full w-full lg:w-[72%] object-cover object-center opacity-85"
      />

      {/* Deep Midnight Blue & Teal Atmospheric Glow */}
      <div
        className="absolute -top-24 left-[18%] w-[640px] h-[500px] rounded-full opacity-45 blur-[130px]"
        style={{
          background: 'radial-gradient(circle, rgba(71,123,255,0.34) 0%, rgba(11,18,32,0) 70%)',
        }}
      />

      {/* Sweeping Diagonal Glossy Waves */}
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="noir-curve-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#42D6C5" stopOpacity="0" />
            <stop offset="42%" stopColor="#477BFF" stopOpacity="0.7" />
            <stop offset="78%" stopColor="#42D6C5" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#477BFF" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <path
          d="M-60 220 C240 280, 440 520, 740 725 C980 885, 1340 845, 1650 700"
          stroke="url(#noir-curve-stroke)"
          strokeWidth="2.2"
          fill="none"
          opacity="0.72"
        />
      </svg>

      {/* Seamless Left & Bottom Readability Mask */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(11,18,32,0.96) 0%, rgba(11,18,32,0.82) 32%, rgba(11,18,32,0.28) 54%, rgba(11,18,32,0.08) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-28"
        style={{
          background: 'linear-gradient(to top, #0B1220 0%, rgba(11,18,32,0.55) 55%, transparent 100%)',
        }}
      />
    </div>
  );
}