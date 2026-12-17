import Img from '../common/Img';

export default function MidnightLuxeBackdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none bg-[#171717]">
      {/* Real Auditorium Conference Photography */}
      <Img
        loading="eager"
        src="/images/hero-auditorium.jpg"
        alt=""
        className="absolute right-0 top-0 h-full w-full lg:w-[74%] object-cover object-center opacity-80"
      />

      {/* Warm Gold & Obsidian Ambient Lighting */}
      <div
        className="absolute -top-24 -left-20 w-[560px] h-[500px] rounded-full opacity-35 blur-[120px]"
        style={{
          background: 'radial-gradient(circle, rgba(212,175,55,0.28) 0%, rgba(23,23,23,0) 70%)',
        }}
      />

      {/* Sweeping Gold Satin Ribbon Accent */}
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="luxe-curve-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F5E6C8" stopOpacity="0" />
            <stop offset="50%" stopColor="#D4AF37" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#B89024" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M1080 900 C1280 845, 1460 720, 1620 440"
          stroke="url(#luxe-curve-stroke)"
          strokeWidth="2.6"
          fill="none"
          opacity="0.78"
        />
      </svg>

      {/* Seamless Left & Bottom Vignette for Crisp Typography */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, #171717 0%, #171717 30%, rgba(23,23,23,0.82) 48%, rgba(23,23,23,0.22) 72%, rgba(23,23,23,0.38) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-32"
        style={{
          background: 'linear-gradient(to top, #171717 0%, rgba(23,23,23,0.55) 45%, transparent 100%)',
        }}
      />
    </div>
  );
}