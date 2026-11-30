import { useEffect, useLayoutEffect, useRef, useState } from 'react';

type Stat = { value: string; label: string };

const ease = (x: number) => 1 - (1 - x) ** 3;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const RED = 'text-[#e72023]';

// "6+" → đếm tới 6, "+" đỏ; "100%" → đếm tới 100, "%" đỏ; "1–2" → giữ số, gạch nối đỏ
function Value({ value, p }: { value: string; p: number }) {
  const one = /^(\d+)(\D*)$/.exec(value);
  if (one)
    return (
      <>
        {Math.round(Number(one[1]) * p)}
        <span className={RED}>{one[2]}</span>
      </>
    );
  const range = /^(\d+)(\D+)(\d+)$/.exec(value);
  if (range)
    return (
      <>
        {range[1]}
        <span className={RED}>{range[2]}</span>
        {range[3]}
      </>
    );
  return <>{value}</>;
}

/**
 * Dải số liệu dưới hero: xuất hiện cuối chuỗi animation của hero (CSS, delay 1s),
 * đường kẻ đỏ chạy ngang, rồi các số đếm lần lượt từ trái sang khi dải nằm trong màn hình.
 */
export function HeroStats({ stats }: { stats: Stat[] }) {
  const ref = useRef<HTMLDivElement>(null);
  // elapsed = Infinity: hiện số thật (prerender / giảm chuyển động); 0 trở lên: đang đếm
  const [elapsed, setElapsed] = useState(Infinity);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Về 0 trước khi trình duyệt vẽ; lúc này dải còn đang ẩn (fade-up có delay) nên không thấy nháy
  useLayoutEffect(() => {
    if (!reduced()) setElapsed(0);
  }, []);

  useEffect(() => {
    if (reduced()) return;
    let raf = 0;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => {
          const t0 = performance.now();
          const tick = (now: number) => {
            const t = now - t0;
            setElapsed(t);
            if (t < 1200 + stats.length * 120) raf = requestAnimationFrame(tick);
            else setElapsed(Infinity);
          };
          raf = requestAnimationFrame(tick);
        }, 900);
      },
      { threshold: 0.3 },
    );
    io.observe(ref.current!);
    return () => {
      io.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [stats.length]);

  return (
    <div ref={ref} className="mt-16 animate-fade-up motion-reduce:animate-none sm:mt-20" style={{ animationDelay: '1000ms' }}>
      <div aria-hidden="true" className="h-px bg-(--fg)/12">
        <div className="h-full origin-left animate-draw bg-linear-to-r from-[#e72023] via-[#e72023]/50 to-transparent motion-reduce:animate-none" style={{ animationDelay: '1100ms' }} />
      </div>
      <dl className="grid grid-cols-2 md:grid-cols-4">
        {stats.map((s, i) => {
          const p = elapsed === Infinity ? 1 : ease(clamp((elapsed - i * 120) / 1200));
          return (
            <div
              key={s.label}
              className="flex flex-col border-(--fg)/10 py-6 pr-4 max-md:even:border-l max-md:even:pl-5 max-md:nth-[n+3]:border-t md:py-8 md:pl-7 md:first:pl-0 md:not-first:border-l"
            >
              <dt className="order-2 mt-2 max-w-[16ch] text-sm leading-snug text-(--fg)/55">{s.label}</dt>
              <dd className="order-1 text-5xl leading-none font-semibold tracking-[-0.04em] tabular-nums font-stretch-125% lg:text-6xl">
                <Value value={s.value} p={p} />
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
