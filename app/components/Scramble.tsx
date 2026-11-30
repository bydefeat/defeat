import { useEffect, useState } from 'react';

const GLYPHS = 'abcdeghiklmnopqrstuvxy#%&*+=<>/';
const KEEP = /[\s,.]/;

export function Scramble({ text, delay = 0, duration = 1000 }: { text: string; delay?: number; duration?: number }) {
  const [chars, setChars] = useState<{ c: string; on: boolean }[] | null>(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const all = [...text];
    const t0 = performance.now() + delay;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const done = Math.max(0, (now - t0) / duration) * all.length;
      if (done >= all.length) {
        setChars(null);
        return;
      }
      if (now - last > 45) {
        last = now;
        setChars(all.map((c, i) => (i < done || KEEP.test(c) ? { c, on: false } : { c: GLYPHS[(Math.random() * GLYPHS.length) | 0], on: true })));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, delay, duration]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {chars ? chars.map((ch, i) => (ch.on ? <span key={i} className="text-[#e72023]">{ch.c}</span> : ch.c)) : text}
      </span>
    </>
  );
}
