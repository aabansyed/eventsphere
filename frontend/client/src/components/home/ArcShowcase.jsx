import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';

// Apni videos yahan rakhein: public/videos/arc/arc-1.mp4 ... arc-11.mp4
const ITEMS = [
  'Live Event Experience', 'Keynote Sessions', 'Networking', 'Interactive Workshops', 'Exhibition Highlights',
  'Grand Event Moments', 'Meet Rocco | AI Event Assistant', 'Live Schedule & Book a Booth', 'Discover Expo',   'EventSphere Platform Overview' ,'Registration & Digital PDF Tickets', 
];
export default function ArcShowcase() {
  const stage = useRef(null);
  const selected = useRef(null); // awaaz ke saath chalne wala card
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    const root = stage.current;
    const cards = [...root.querySelectorAll('[data-card]')];
    const circle = root.querySelector('[data-circle]');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let offset = 0;
    let lastY = window.scrollY;

    let onScreen = false;
    const watch = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; });
    watch.observe(root);

    const tick = () => {
      const scrolled = window.scrollY - lastY;
      lastY = window.scrollY;
      if (selected.current === null && !still) offset -= 0.06 * gsap.ticker.deltaRatio() + scrolled * 0.02;

      const radius = Math.max(700, root.clientWidth * 0.85);
      const step = ((cards[0].offsetWidth + 90) / radius) * (180 / Math.PI);
      const total = step * cards.length;
      cards.forEach((card, i) => {
        // gol ghoomta rahe: aakhri card ghoom kar wapas shuru mein
        const angle = ((((i * step + offset) % total) + total * 1.5) % total) - total / 2;
        card.style.transformOrigin = `50% ${radius}px`;
        card.style.transform = `translateX(-50%) rotate(${angle}deg)`;
        // sirf screen wali videos chalein (laptop par load kam)
        const video = card.querySelector('video');
        // baqi videos bina awaaz; click ki hui video akeli awaaz ke saath
        const chosen = selected.current === i;
        video.muted = !chosen;
        const play = onScreen && (selected.current === null ? !still && Math.abs(angle) < 60 : chosen);
        if (play && video.paused) video.play().catch(() => {});
        if (!play && !video.paused) video.pause();
      });
      circle.style.width = circle.style.height = `${radius * 2}px`;
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      watch.disconnect();
    };
  }, []);

  const toggle = (i, card) => {
    selected.current = selected.current === i ? null : i;
    setStopped(selected.current !== null);
    const video = card.querySelector('video');
    // browser awaaz sirf click ke andar hi on karne deta hai
    if (selected.current === i) {
      video.muted = false;
      video.currentTime = 0;
      video.play().catch(() => {});
    } else {
      video.muted = true;
    }
  };

  return (
    <section className="py-20">
      <div ref={stage} className="relative h-[460px] overflow-hidden sm:h-[540px]">
        <div data-circle className="pointer-events-none absolute left-1/2 top-[130px] -translate-x-1/2 rounded-full border border-dashed border-current opacity-20" />
        {ITEMS.map((title, i) => (
          <div
            key={title}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter') toggle(i, e.currentTarget); }}
            data-card
            onClick={(e) => toggle(i, e.currentTarget)}
            className="absolute left-1/2 top-6 cursor-pointer w-[250px] rounded-lg bg-[#1f1d1c] p-2 text-left shadow-2xl sm:w-[320px]"
          >
            <video
              src={`/videos/arc/arc-${i + 1}.mp4`}
              muted
              loop
              playsInline
              preload="metadata"
              className="aspect-video w-full rounded object-cover"
            />
            <span className="block px-1 pb-1 pt-3 text-sm font-medium text-white">{title}</span>
          </div>
        ))}
      </div>
      <p className="text-center text-xs opacity-60">{stopped ? 'Click the card to replay the video.' : 'Click a card to watch with sound.'}</p>
    </section>
  );
}