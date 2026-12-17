import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Intro screen shown before the website.
 * Stage 1: "Enter" prompt — click anywhere or press Enter to start.
 * Stage 2: Intro video plays full screen.
 * Stage 3: When the video ends (or is skipped), the website loads.
 */
export default function IntroSplash({ onFinish }) {
  const [stage, setStage] = useState('enter'); // 'enter' | 'playing' | 'leaving'
  const videoRef = useRef(null);
  const finishedRef = useRef(false);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    // Fade out, then hand over to the website
    setStage('leaving');
    setTimeout(onFinish, 600);
  }, [onFinish]);

  const start = useCallback(() => {
    if (stage !== 'enter') return;
    setStage('playing');
    const video = videoRef.current;
    if (!video) return finish();
    video.currentTime = 0;
    const playPromise = video.play();
    if (playPromise && playPromise.catch) {
      // If the browser refuses to play the video, go straight to the website
      playPromise.catch(finish);
    }
  }, [stage, finish]);

  useEffect(() => {
    const onKey = (e) => {
      if (stage === 'enter' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        start();
      } else if (stage === 'playing' && e.key === 'Escape') {
        finish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage, start, finish]);

  // Lock page scroll while the intro is on screen
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[9999] bg-black transition-opacity ${
        stage === 'leaving' ? 'opacity-0' : 'opacity-100'
      }`}
      style={{ transitionDuration: '600ms' }}
    >
      {/* Intro video (preloaded, hidden until Enter). Phone portrait par poora frame dikhe, kate nahi */}
      <video
        ref={videoRef}
        src="/videos/intro.mp4"
        preload="auto"
        playsInline
        onEnded={finish}
        onError={() => stage === 'playing' && finish()}
        className={`absolute inset-0 h-full w-full object-cover portrait:object-contain transition-opacity duration-700 ${
          stage === 'enter' ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Enter prompt */}
      {stage === 'enter' && (
        <button
          type="button"
          onClick={start}
          autoFocus
          className="group absolute inset-0 flex h-full w-full cursor-pointer flex-col items-center justify-center gap-10 bg-[radial-gradient(ellipse_at_center,#1a150c_0%,#070709_70%)] text-[#F5E6C8] outline-none"
        >
          <span
            className="text-2xl font-semibold tracking-wide sm:text-3xl"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Event<span className="text-[#D4AF37]">Sphere</span>
          </span>

          <span className="relative flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44">
            <span
              className="absolute inset-0 rounded-full border border-[#D4AF37]/40 motion-safe:animate-ping"
              style={{ animationDuration: '2.4s' }}
            />
            <span className="absolute inset-0 rounded-full border border-[#D4AF37]/70 transition-all duration-300 group-hover:scale-105 group-hover:border-[#F0C86E] group-focus-visible:border-[#F0C86E] group-focus-visible:ring-2 group-focus-visible:ring-[#F0C86E]/60 group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-black" />
            <span className="text-xl font-semibold tracking-[0.2em] text-[#F0C86E] sm:text-2xl">
              Enter
            </span>
          </span>

          <span className="text-sm text-[#9D978D]">Click anywhere or press Enter</span>
        </button>
      )}

      {/* Skip while the video plays */}
      {stage === 'playing' && (
        <button
          type="button"
          onClick={finish}
          className="absolute bottom-6 right-6 rounded-full border border-white/25 bg-black/40 px-5 py-2 text-sm text-white/85 backdrop-blur transition hover:border-[#D4AF37]/60 hover:text-white focus-visible:outline-2 focus-visible:outline-[#F0C86E]"
        >
          Skip intro
        </button>
      )}
    </div>
  );
}