import { useEffect, useState } from 'react';

// Chữ "giải mã" kiểu pixel: ký tự xáo trộn (màu đỏ) rồi chốt dần từ trái sang phải thành chữ thật.
// Lúc prerender trả về chữ thật (SEO, chưa chạy JS). Trình đọc màn hình luôn đọc chữ thật (sr-only).
const GLYPHS = 'abcdeghiklmnopqrstuvxy#%&*+=<>/';
const KEEP = /[\s,.]/; // giữ nguyên khoảng trắng / dấu câu để chữ không nhảy dòng lung tung

export function Scramble({ text, delay = 0, duration = 1000 }: { text: string; delay?: number; duration?: number }) {
  const [chars, setChars] = useState<{ c: string; on: boolean }[] | null>(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const all = [...text];
    const t0 = performance.now() + delay;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const done = Math.max(0, (now - t0) / duration) * all.length; // số ký tự đã chốt
      if (done >= all.length) {
        setChars(null);
        return;
      }
      if (now - last > 45) {
        // ~22 lần/giây: đủ nhiễu mà mắt vẫn đọc theo được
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
