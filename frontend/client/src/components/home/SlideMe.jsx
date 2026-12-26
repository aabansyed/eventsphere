import '@fontsource/modak';
import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import Slider from 'smooothy';
import { useTheme } from '../../context/ThemeContext';

// space khali jagah hai, aur EVENTSPHERE ke baad laal dil
const INTRO = 'THANKS FOR EXPLORING THE ';
const BRAND = 'EVENTSPHERE';
const LETTERS = [...INTRO, ...BRAND, '♥', ' '];
const isBrand = (i) => i >= INTRO.length && i < INTRO.length + BRAND.length;
// baqi text halka aur ek jaisa, taake nazar EVENTSPHERE par jaye
const PLAIN = { midnightLuxe: '#8f8672', noirModern: '#7b8aa8' };

// gold theme: garam charcoal + sunehri roshni, blue theme: navy + blue/teal roshni
const LOOKS = {
  midnightLuxe: {
    section: 'radial-gradient(60% 80% at 50% 45%, rgba(212,175,55,0.20), transparent 70%), linear-gradient(180deg, #161412, #1f1b15 50%, #161412)',
    letter: 'linear-gradient(180deg, #fff6dc 20%, #d4af37 85%)',
    line: 'rgba(212,175,55,0.22)',
  },
  noirModern: {
    section: 'radial-gradient(45% 70% at 30% 40%, rgba(71,123,255,0.24), transparent 70%), radial-gradient(45% 70% at 72% 65%, rgba(66,214,197,0.18), transparent 70%), linear-gradient(180deg, #0f1218, #111a2c 50%, #0f1218)',
    letter: 'linear-gradient(180deg, #ffffff 20%, #56d6c5 60%, #477bff 90%)',
    line: 'rgba(122,162,255,0.22)',
  },
};

export default function SlideMe() {
  const wrap = useRef(null);
  const { themeId } = useTheme();
  const look = LOOKS[themeId] || LOOKS.midnightLuxe;
  const plain = PLAIN[themeId] || PLAIN.midnightLuxe;

  useEffect(() => {
    const root = wrap.current;
    const core = new Slider(root, { infinite: true, snap: true });
    const slides = [...root.children];
    const tick = () => {
      core.update();
      const mid = window.innerWidth / 2;
      slides.forEach((slide) => {
        const box = slide.getBoundingClientRect();
        const d = (box.left + box.width / 2 - mid) / box.width; // beech se kitni door
        const letter = slide.querySelector('[data-letter]');
        // beech ke teen letters box bhar kar bahar, us ke aage tezi se chote
        const far = Math.abs(d);
        const scale = far <= 1 ? 1.9 - far * 0.1 : Math.max(0.75, 1.8 - (far - 1) * 0.9);
        // bayan letter upar se bahar nikle, dayan neeche se
        const lift = Math.max(-1, Math.min(1, d)) * 11;
        const tilt = Math.max(-14, Math.min(14, d * 7));
        letter.style.transform = `translateY(${lift}%) rotate(${tilt}deg) scale(${scale})`;
        slide.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      });
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      core.destroy();
    };
  }, []);

  return (
    <section aria-label="Thanks for exploring the EventSphere" className="overflow-hidden py-28 text-white" style={{ background: look.section }}>
      <div ref={wrap} className="flex cursor-grab touch-pan-y select-none active:cursor-grabbing">
        {LETTERS.map((char, i) => {
          const heart = char === '♥';
          const blank = char === ' ';
          const focus = isBrand(i) || heart;
          let paint = { color: plain };
          if (heart) paint = { color: '#ef2b45', textShadow: '0 0 40px rgba(239,43,69,0.55)' };
          else if (isBrand(i)) paint = { backgroundImage: look.letter, backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' };

          return (
            <div key={i} className="relative w-[46vw] shrink-0 px-2 font-mono text-[11px] uppercase sm:w-[20vw]">
              <div
                className={`relative flex aspect-[3/4] items-center justify-center rounded-2xl border ${focus ? 'bg-white/[0.04]' : ''} ${blank ? 'invisible' : ''}`}
                style={{ borderColor: focus ? look.line : 'rgba(255,255,255,0.06)' }}
              >
                <div data-letter className="leading-none will-change-transform" style={{ fontFamily: 'Modak, cursive', fontSize: 'clamp(150px, 19vw, 320px)' }}>
                  <span style={paint}>{char}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}