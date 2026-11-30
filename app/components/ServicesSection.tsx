import {
  AppleLogoIcon,
  ArrowUpRightIcon,
  CaretLeftIcon,
  CheckIcon,
  FileCodeIcon,
  FileTextIcon,
  FileZipIcon,
  GooglePlayLogoIcon,
  HouseSimpleIcon,
  MagnifyingGlassIcon,
  StarIcon,
  UserIcon,
} from '@phosphor-icons/react';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { SERVICES, TECH, TEXT, type Lang } from '../i18n';
import { Logo } from './TechSection';

type Slug = (typeof SERVICES)[number]['slug'];
export type Tracks = Record<string, Keyframe[]>;
export type Step = [at: number, dur: number, to: Keyframe, ease?: string];

const H = 256;
export const BAR = 'rounded-full bg-(--fg)/10';
export const E = {
  io: 'cubic-bezier(0.65,0,0.35,1)',
  out: 'cubic-bezier(0.16,1,0.3,1)',
  back: 'cubic-bezier(0.34,1.56,0.64,1)',
  sine: 'cubic-bezier(0.37,0,0.63,1)',
};

export function tl(init: Keyframe, ...steps: Step[]): Keyframe[] {
  const out: Keyframe[] = [{ ...init, offset: 0 }];
  let cur = init;
  let last = 0;
  const o = (x: number) => (last = Math.min(1, Math.max(last, Math.round(x * 1e4) / 1e4)));
  for (const [at, dur, to, ease = E.io] of steps) {
    out.push({ ...cur, offset: o(at), easing: ease });
    cur = { ...cur, ...to };
    out.push({ ...cur, offset: o(at + dur) });
  }
  out.push({ ...cur, offset: 1 });
  return out;
}

export const bob = (amp: number, cycles: number): Keyframe[] => {
  const f: Keyframe[] = [];
  for (let c = 0; c < cycles; c++) {
    f.push({ offset: c / cycles, transform: 'translateY(0px)', easing: E.sine });
    f.push({ offset: (c + 0.5) / cycles, transform: `translateY(${-amp}px)`, easing: E.sine });
  }
  f.push({ offset: 1, transform: 'translateY(0px)' });
  return f;
};

export const blink = (cycles: number, at: number): Keyframe[] => {
  const f: Keyframe[] = [{ offset: 0, opacity: 0.3 }];
  for (let c = 0; c < cycles; c++) {
    const b = c / cycles;
    f.push({ offset: b + at / cycles, opacity: 0.3 }, { offset: b + (at + 0.15) / cycles, opacity: 1 }, { offset: b + (at + 0.3) / cycles, opacity: 0.3 });
  }
  f.push({ offset: 1, opacity: 0.3 });
  return f;
};

export const bump = (t: number, s = 1.12) => tl({ transform: 'scale(1)' }, [t, 0.03, { transform: `scale(${s})` }, E.out], [t + 0.03, 0.07, { transform: 'scale(1)' }]);
const ring = (t: number) =>
  tl({ opacity: 0, transform: 'scale(1)' }, [t, 0.01, { opacity: 1 }], [t + 0.01, 0.12, { opacity: 0, transform: 'scale(1.6)' }, E.out], [t + 0.14, 0.01, { transform: 'scale(1)' }]);

export function Stage({ w, h = H, T, tracks, children }: { w: number; h?: number; T: number; tracks: Tracks; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const panel = el.parentElement!;
    const ro = new ResizeObserver(() => {
      el.style.scale = String(Math.min(1, (panel.clientWidth - 12) / w, (panel.clientHeight - 8) / h));
    });
    ro.observe(panel);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => ro.disconnect();
    const anims = Object.entries(tracks).flatMap(([k, f]) =>
      [...el.querySelectorAll<HTMLElement>(`[data-a="${k}"]`)].map((n) => n.animate(f, { duration: T, iterations: Infinity })),
    );
    const io = new IntersectionObserver(([e]) => anims.forEach((a) => (e.isIntersecting ? a.play() : a.pause())));
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      anims.forEach((a) => a.cancel());
    };
  }, []);
  return (
    <div ref={ref} className="relative shrink-0" style={{ width: w, height: h }}>
      {children}
    </div>
  );
}

export const at = (left: number, top: number, w?: number, h?: number): CSSProperties => ({ position: 'absolute', left, top, width: w, height: h });

export function Chip({ slug, size = 44 }: { slug: string; size?: number }) {
  const tech = TECH.find((x) => x.slug === slug)!;
  return (
    <span className="tile grid place-items-center rounded-xl" style={{ width: size, height: size }}>
      <Logo tech={tech} className="size-6" />
    </span>
  );
}

export function Pointer({ a, x, y }: { a: string; x: number; y: number }) {
  return (
    <svg data-a={a} width="14" height="20" viewBox="-1 -1 14 20" className="pointer-events-none absolute z-30 overflow-visible drop-shadow-[0_2px_3px_rgb(0_0_0/0.35)]" style={{ left: x - 1, top: y - 1, transformOrigin: '1px 1px', opacity: 0 }}>
      <path d="M0 0V15.5L4.2 11.6 7 18 9.6 16.9 6.9 10.6H12.2Z" className="fill-(--fg) stroke-(--bg)" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

function Tap({ a, x, y }: { a: string; x: number; y: number }) {
  return <span data-a={a} className="pointer-events-none absolute z-30 size-6 rounded-full bg-(--fg)/40 ring-2 ring-(--fg)/30" style={{ left: x - 12, top: y - 12, opacity: 0 }} />;
}

const SYS_PATHS = ['M80 80C110 80 110 128 140 128', 'M80 176C110 176 110 128 140 128', 'M380 128C410 128 410 80 440 80', 'M380 128C410 128 410 176 440 176'];
const CHART = 'M0 50C24 48 34 38 56 38S92 30 114 24 150 12 170 8';
const packet = (t: number) =>
  tl({ offsetDistance: '0%', opacity: 0 }, [t, 0.01, { opacity: 1 }], [t + 0.01, 0.13, { offsetDistance: '100%' }], [t + 0.14, 0.02, { opacity: 0 }], [0.99, 0.01, { offsetDistance: '0%' }]);
const chartStep = (k: string, vals: string[]) =>
  tl({ [k]: vals[0], opacity: 1 }, [0.18, 0.06, { [k]: vals[1] }], [0.4, 0.06, { [k]: vals[2] }], [0.64, 0.06, { [k]: vals[3] }], [0.84, 0.06, { [k]: vals[4] }], [0.93, 0.04, { opacity: 0 }], [0.97, 0.01, { [k]: vals[0] }], [0.98, 0.02, { opacity: 1 }]);

const SYS: Tracks = {
  pk0: packet(0.04),
  pk1: packet(0.26),
  pk2: packet(0.5),
  pk3: packet(0.7),
  c0: bump(0.02),
  r0: ring(0.02),
  c1: bump(0.24),
  r1: ring(0.24),
  c2: bump(0.64),
  r2: ring(0.64),
  c3: bump(0.84),
  r3: ring(0.84),
  live: tl({ opacity: 0.35, transform: 'scale(1)' }, [0.18, 0.02, { opacity: 1, transform: 'scale(1.6)' }], [0.2, 0.06, { opacity: 0.35, transform: 'scale(1)' }], [0.4, 0.02, { opacity: 1, transform: 'scale(1.6)' }], [0.42, 0.06, { opacity: 0.35, transform: 'scale(1)' }]),
  nav: tl({ transform: 'translateY(0px)' }, [0.4, 0.05, { transform: 'translateY(12px)' }], [0.64, 0.05, { transform: 'translateY(24px)' }], [0.84, 0.05, { transform: 'translateY(36px)' }], [0.94, 0.05, { transform: 'translateY(0px)' }]),
  k0: tl({ transform: 'scaleX(0.3)' }, [0.18, 0.06, { transform: 'scaleX(1)' }, E.out], [0.92, 0.06, { transform: 'scaleX(0.3)' }]),
  k1: tl({ transform: 'scaleX(0.3)' }, [0.4, 0.06, { transform: 'scaleX(1)' }, E.out], [0.92, 0.06, { transform: 'scaleX(0.3)' }]),
  k2: tl({ transform: 'scaleX(0.3)' }, [0.64, 0.06, { transform: 'scaleX(1)' }, E.out], [0.92, 0.06, { transform: 'scaleX(0.3)' }]),
  line: chartStep('strokeDashoffset', ['1', '0.75', '0.5', '0.25', '0']),
  dot: chartStep('offsetDistance', ['0%', '25%', '50%', '75%', '100%']),
  area: chartStep('clipPath', ['inset(0 100% 0 0)', 'inset(0 75% 0 0)', 'inset(0 50% 0 0)', 'inset(0 25% 0 0)', 'inset(0 0% 0 0)']),
};

function System() {
  const chips = [
    { slug: 'react', x: 36, y: 58 },
    { slug: 'flutter', x: 36, y: 154 },
    { slug: 'postgresql', x: 440, y: 58 },
    { slug: 'redis', x: 440, y: 154 },
  ];
  return (
    <Stage w={520} T={8000} tracks={SYS}>
      <svg width="520" height={H} className="absolute inset-0" fill="none" aria-hidden>
        {SYS_PATHS.map((d) => (
          <g key={d}>
            <path d={d} stroke="currentColor" strokeOpacity="0.12" />
            <path d={d} stroke="#e72023" strokeOpacity="0.35" strokeWidth="1.25" strokeLinecap="round" strokeDasharray="2 8" className="animate-flow" />
          </g>
        ))}
      </svg>
      {SYS_PATHS.map((d, i) => (
        <span
          key={d}
          data-a={`pk${i}`}
          className="absolute top-0 left-0 z-10 size-2 rounded-full bg-[#e72023] shadow-[0_0_10px_2px_rgb(231_32_35/0.7)]"
          style={{ offsetPath: `path("${d}")`, offsetRotate: '0deg', offsetAnchor: '50% 50%', opacity: 0 }}
        />
      ))}
      {chips.map((c, i) => (
        <span key={c.slug} style={at(c.x, c.y, 44, 44)}>
          <span data-a={`r${i}`} className="absolute inset-0 rounded-xl ring-2 ring-[#e72023]/70" style={{ opacity: 0 }} />
          <span data-a={`c${i}`} className="block">
            <Chip slug={c.slug} />
          </span>
        </span>
      ))}
      <div className="tile overflow-hidden rounded-xl" style={at(140, 44, 240, 168)}>
        <div className="flex h-6 items-center gap-1 border-b border-(--tile-ring) px-2.5">
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span data-a="live" className="ml-auto size-1.5 rounded-full bg-[#22c55e]" />
        </div>
        <div style={at(10, 34, 40, 42)}>
          {[1, 0.8, 1, 0.6].map((w, i) => (
            <span key={i} className={`absolute left-0 h-1.5 ${BAR}`} style={{ top: i * 12, width: `${w * 100}%` }} />
          ))}
          <span data-a="nav" className="absolute top-0 left-0 h-1.5 w-full rounded-full bg-[#e72023]/80" />
        </div>
        {[0, 1, 2].map((i) => (
          <span key={i} className="rounded-md bg-(--fg)/[0.04] p-1.5" style={at(60 + i * 58, 34, 52, 28)}>
            <span className={`block h-1 w-1/2 ${BAR}`} />
            <span data-a={`k${i}`} className="mt-1.5 block h-1.5 origin-left rounded-full bg-(--fg)/30" />
          </span>
        ))}
        <div style={at(60, 84, 170, 60)}>
          <svg width="170" height="60" viewBox="0 0 170 60" className="absolute inset-0 overflow-visible" aria-hidden>
            <defs>
              <linearGradient id="sys-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#e72023" stopOpacity="0.22" />
                <stop offset="1" stopColor="#e72023" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path data-a="area" d={`${CHART}V60H0Z`} fill="url(#sys-area)" />
            <path data-a="line" d={CHART} fill="none" stroke="#e72023" strokeWidth="1.5" strokeLinecap="round" pathLength={1} strokeDasharray="1" />
          </svg>
          <span
            data-a="dot"
            className="absolute top-0 left-0 size-2 rounded-full bg-[#e72023] ring-4 ring-[#e72023]/20"
            style={{ offsetPath: `path("${CHART}")`, offsetRotate: '0deg', offsetAnchor: '50% 50%', offsetDistance: '100%' }}
          />
        </div>
      </div>
    </Stage>
  );
}

const build = (t: number) => tl({ transform: 'scaleX(0)' }, [t, 0.07, { transform: 'scaleX(1)' }, E.out], [0.96, 0.01, { transform: 'scaleX(0)' }]);

const WEB: Tracks = {
  load: tl({ transform: 'scaleX(0)', opacity: 1 }, [0, 0.1, { transform: 'scaleX(0.7)' }, E.out], [0.1, 0.06, { transform: 'scaleX(1)' }], [0.17, 0.04, { opacity: 0 }], [0.97, 0.01, { transform: 'scaleX(0)' }], [0.98, 0.02, { opacity: 1 }]),
  url: tl({ width: '0ch' }, [0.02, 0.1, { width: '9ch' }, 'steps(9)'], [0.96, 0.01, { width: '0ch' }]),
  page: tl({ opacity: 1 }, [0.86, 0.07, { opacity: 0 }], [0.98, 0.02, { opacity: 1 }]),
  b0: build(0.1),
  b1: build(0.13),
  b2: build(0.16),
  b3: build(0.19),
  b4: build(0.22),
  b5: build(0.24),
  img: tl({ opacity: 0, transform: 'scale(0.92)' }, [0.2, 0.1, { opacity: 1, transform: 'scale(1)' }, E.out], [0.96, 0.01, { opacity: 0, transform: 'scale(0.92)' }]),
  pop: tl({ transform: 'scale(0)' }, [0.3, 0.06, { transform: 'scale(1)' }, E.back], [0.96, 0.01, { transform: 'scale(0)' }]),
  press: tl({ transform: 'scale(1)' }, [0.555, 0.02, { transform: 'scale(0.9)' }], [0.575, 0.05, { transform: 'scale(1)' }, E.back]),
  label: tl({ opacity: 1 }, [0.575, 0.02, { opacity: 0 }], [0.96, 0.01, { opacity: 1 }]),
  done: tl({ opacity: 0, transform: 'scale(0.4)' }, [0.58, 0.05, { opacity: 1, transform: 'scale(1)' }, E.back], [0.96, 0.01, { opacity: 0, transform: 'scale(0.4)' }]),
  cur: tl(
    { transform: 'translate(150px,80px) scale(1)', opacity: 0 },
    [0.38, 0.17, { transform: 'translate(0px,0px) scale(1)', opacity: 1 }, E.out],
    [0.555, 0.02, { transform: 'translate(0px,0px) scale(0.8)' }],
    [0.575, 0.04, { transform: 'translate(0px,0px) scale(1)' }],
    [0.72, 0.14, { transform: 'translate(110px,70px) scale(1)', opacity: 0 }],
    [0.98, 0.01, { transform: 'translate(150px,80px) scale(1)' }],
  ),
  rip: tl({ transform: 'scale(0.3)', opacity: 0 }, [0.555, 0.01, { opacity: 0.8 }], [0.565, 0.14, { transform: 'scale(2.6)', opacity: 0 }, E.out], [0.8, 0.01, { transform: 'scale(0.3)' }]),
  toast: tl({ transform: 'translateY(-10px)', opacity: 0 }, [0.62, 0.06, { transform: 'translateY(0px)', opacity: 1 }, E.out], [0.8, 0.05, { transform: 'translateY(-10px)', opacity: 0 }]),
  next: bob(5, 2),
};

function Browser() {
  const bars: [string, CSSProperties][] = [
    ['h-1.5 bg-(--fg)/60', at(16, 14, 26, 6)],
    ['h-1 bg-(--fg)/15', at(176, 15, 104, 4)],
    ['h-2.5 bg-(--fg)/75', at(16, 40, 124, 10)],
    ['h-2.5 bg-(--fg)/75', at(16, 54, 92, 10)],
    ['h-1 bg-(--fg)/15', at(16, 74, 122, 4)],
    ['h-1 bg-(--fg)/15', at(16, 82, 98, 4)],
  ];
  return (
    <Stage w={340} T={8000} tracks={WEB}>
      <div className="tile overflow-hidden rounded-xl" style={at(22, 34, 296, 188)}>
        <div className="relative flex h-[26px] items-center gap-1 border-b border-(--tile-ring) px-2.5">
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span className="ml-3 flex h-4 flex-1 items-center rounded-md bg-(--fg)/[0.05] px-2 font-mono text-[9px] text-(--fg)/55">
            <span data-a="url" className="block overflow-hidden whitespace-nowrap" style={{ width: '9ch' }}>
              defeat.vn
            </span>
          </span>
          <span data-a="load" className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-[#e72023]" />
        </div>
        <div data-a="page" className="absolute inset-x-0 top-[26px] bottom-0">
          {bars.map(([c, s], i) => (
            <span key={i} data-a={`b${i}`} className={`origin-left rounded-full ${c}`} style={s} />
          ))}
          <div data-a="img" className="overflow-hidden rounded-lg bg-linear-to-br from-[#ff5a5f] via-[#e72023] to-[#5c0a0d]" style={at(156, 36, 124, 92)}>
            <span className="absolute -top-8 -right-6 size-24 rounded-full bg-white/20 blur-xl" />
            <span className="absolute bottom-3 left-3 h-1.5 w-12 rounded-full bg-white/80" />
            <span className="absolute bottom-6 left-3 h-1 w-8 rounded-full bg-white/50" />
          </div>
          <span data-a="pop" style={at(16, 96, 64, 20)}>
            <span data-a="press" className="relative grid size-full place-items-center rounded-full bg-[#e72023] shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_6px_14px_-6px_rgb(231_32_35/0.8)]">
              <span data-a="label" className="h-1 w-8 rounded-full bg-white/90" />
              <span data-a="done" className="absolute grid place-items-center" style={{ opacity: 0 }}>
                <CheckIcon weight="bold" className="size-3 text-white" />
              </span>
            </span>
          </span>
          <div data-a="toast" className="tile flex items-center gap-1.5 rounded-lg px-2 py-1.5" style={{ ...at(192, 8, 92), opacity: 0 }}>
            <span className="grid size-3.5 place-items-center rounded-full bg-[#22c55e] text-white">
              <CheckIcon weight="bold" className="size-2" />
            </span>
            <span className="h-1 flex-1 rounded-full bg-(--fg)/40" />
          </div>
        </div>
      </div>
      <span data-a="rip" className="pointer-events-none absolute size-6 rounded-full border-2 border-[#e72023]" style={{ left: 58, top: 154, opacity: 0 }} />
      <Pointer a="cur" x={70} y={166} />
      <span data-a="next" className="absolute" style={{ left: 290, top: 14 }}>
        <span className="block rotate-6">
          <Chip slug="nextdotjs" />
        </span>
      </span>
    </Stage>
  );
}

const APP: Tracks = {
  phone: bob(4, 1),
  home: tl({ transform: 'translateX(0%)', opacity: 1 }, [0.46, 0.08, { transform: 'translateX(-30%)', opacity: 0.4 }, E.out], [0.8, 0.08, { transform: 'translateX(0%)', opacity: 1 }, E.out]),
  detail: tl({ transform: 'translateX(100%)' }, [0.46, 0.08, { transform: 'translateX(0%)' }, E.out], [0.8, 0.08, { transform: 'translateX(100%)' }, E.out]),
  notif: tl({ transform: 'translateY(-52px)' }, [0.18, 0.06, { transform: 'translateY(0px)' }, E.back], [0.34, 0.05, { transform: 'translateY(-52px)' }]),
  tap1: tl({ transform: 'scale(0.4)', opacity: 0 }, [0.42, 0.01, { opacity: 1 }], [0.43, 0.06, { transform: 'scale(1.5)', opacity: 0 }, E.out], [0.6, 0.01, { transform: 'scale(0.4)' }]),
  row: tl({ opacity: 0 }, [0.42, 0.02, { opacity: 1 }], [0.5, 0.04, { opacity: 0 }]),
  tap2: tl({ transform: 'scale(0.4)', opacity: 0 }, [0.68, 0.01, { opacity: 1 }], [0.69, 0.06, { transform: 'scale(1.5)', opacity: 0 }, E.out], [0.85, 0.01, { transform: 'scale(0.4)' }]),
  btn: tl({ transform: 'scale(1)' }, [0.68, 0.02, { transform: 'scale(0.92)' }], [0.7, 0.05, { transform: 'scale(1)' }, E.back]),
  btnLabel: tl({ opacity: 1 }, [0.7, 0.02, { opacity: 0 }], [0.88, 0.02, { opacity: 1 }]),
  btnDone: tl({ opacity: 0, transform: 'scale(0.4)' }, [0.71, 0.05, { opacity: 1, transform: 'scale(1)' }, E.back], [0.88, 0.02, { opacity: 0, transform: 'scale(0.4)' }]),
  shine: tl({ transform: 'translateX(-60px) skewX(-20deg)' }, [0.06, 0.12, { transform: 'translateX(150px) skewX(-20deg)' }], [0.19, 0.01, { transform: 'translateX(-60px) skewX(-20deg)' }]),
  spark: tl({ strokeDashoffset: '1', opacity: 1 }, [0.04, 0.16, { strokeDashoffset: '0' }, E.out], [0.93, 0.04, { opacity: 0 }], [0.97, 0.01, { strokeDashoffset: '1' }], [0.98, 0.02, { opacity: 1 }]),
  ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`s${i}`, tl({ transform: 'scale(0)' }, [0.24 + i * 0.025, 0.05, { transform: 'scale(1)' }, E.back], [0.92, 0.04, { transform: 'scale(0)' }])])),
  store0: bob(5, 3),
  store1: bob(-5, 3),
  flutter: bob(6, 2),
};

function Phone() {
  const rows = [92, 114, 136, 158];
  return (
    <Stage w={340} T={9000} tracks={APP}>
      <div data-a="phone" style={at(110, 22, 120, 234)}>
        <div className="size-full rounded-t-[2rem] bg-[#0c0c0e] p-[5px] pb-0 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14),0_24px_40px_-16px_rgb(0_0_0/0.55)]">
          <div className="relative size-full overflow-hidden rounded-t-[1.7rem] bg-(--bg)">
            <div className="absolute inset-x-0 top-0 z-20 flex h-6 items-center justify-between px-3.5 text-[7px] font-semibold">
              <span>9:41</span>
              <span className="h-3 w-10 rounded-full bg-[#0c0c0e]" />
              <span className="h-1.5 w-2.5 rounded-[2px] bg-(--fg)/80" />
            </div>
            <div data-a="home" className="absolute inset-0 top-6">
              <span className={`absolute h-1 w-8 ${BAR}`} style={{ left: 8, top: 6 }} />
              <span className="absolute h-2 w-14 rounded-full bg-(--fg)/70" style={{ left: 8, top: 12 }} />
              <span className="absolute size-5 rounded-full bg-linear-to-b from-(--fg)/15 to-(--fg)/30" style={{ left: 82, top: 3 }} />
              <div className="absolute overflow-hidden rounded-xl bg-linear-to-br from-[#ff4d4f] to-[#a8141a] p-2 shadow-[0_8px_16px_-8px_rgb(231_32_35/0.8)]" style={{ left: 8, top: 28, width: 94, height: 54 }}>
                <span data-a="shine" className="absolute inset-y-0 left-0 w-8 bg-white/35 blur-[2px]" />
                <span className="block h-1 w-8 rounded-full bg-white/60" />
                <span className="mt-1 block h-2.5 w-14 rounded-full bg-white" />
                <svg viewBox="0 0 78 18" className="mt-1.5 w-full" aria-hidden>
                  <path data-a="spark" d="M0 15C10 13 15 8 25 9S42 15 52 9 68 2 78 3" fill="none" stroke="white" strokeOpacity="0.85" strokeWidth="1.5" pathLength={1} strokeDasharray="1" />
                </svg>
              </div>
              {rows.map((y, i) => (
                <div key={y} className="absolute flex items-center gap-1.5 rounded-md px-1" style={{ left: 4, top: y, width: 102, height: 18 }}>
                  {i === 1 && <span data-a="row" className="absolute inset-0 rounded-md bg-(--fg)/[0.07]" style={{ opacity: 0 }} />}
                  <span className={`relative size-3.5 rounded-md ${i === 1 ? 'bg-[#e72023]/20' : 'bg-(--fg)/[0.08]'}`} />
                  <span className="relative flex-1">
                    <span className="block h-1 w-3/4 rounded-full bg-(--fg)/40" />
                    <span className={`mt-0.5 block h-1 w-1/2 ${BAR}`} />
                  </span>
                  <span className={`relative h-1 w-4 ${BAR}`} />
                </div>
              ))}
              <div className="absolute inset-x-2 flex justify-around rounded-full bg-(--island) py-1.5 shadow-[0_0_0_1px_var(--tile-ring),0_4px_10px_-4px_rgb(0_0_0/0.25)]" style={{ top: 181 }}>
                <HouseSimpleIcon weight="fill" className="size-3 text-[#e72023]" />
                <MagnifyingGlassIcon weight="bold" className="size-3 text-(--fg)/40" />
                <UserIcon weight="bold" className="size-3 text-(--fg)/40" />
              </div>
            </div>
            <div data-a="detail" className="absolute inset-0 top-6 bg-(--bg) shadow-[-12px_0_24px_-12px_rgb(0_0_0/0.35)]" style={{ transform: 'translateX(100%)' }}>
              <span className="absolute flex items-center gap-1" style={{ left: 6, top: 3 }}>
                <CaretLeftIcon weight="bold" className="size-2.5 text-(--fg)/60" />
                <span className={`h-1 w-8 ${BAR}`} />
              </span>
              <div className="absolute overflow-hidden rounded-xl bg-linear-to-br from-[#2a2a2e] to-[#0c0c0e]" style={{ left: 8, top: 16, width: 94, height: 66 }}>
                <span className="absolute -right-4 -bottom-6 size-20 rounded-full bg-[#e72023]/60 blur-xl" />
                <span className="absolute top-2 left-2 size-5 rounded-md bg-white/15" />
              </div>
              <span className="absolute h-2 w-16 rounded-full bg-(--fg)/70" style={{ left: 8, top: 90 }} />
              <span className={`absolute h-1 w-20 ${BAR}`} style={{ left: 8, top: 102 }} />
              <span className={`absolute h-1 w-14 ${BAR}`} style={{ left: 8, top: 109 }} />
              <span className="absolute h-2 w-10 rounded-full bg-[#e72023]/80" style={{ left: 8, top: 124 }} />
              <span data-a="btn" className="absolute grid place-items-center rounded-full bg-(--fg) shadow-[0_6px_12px_-6px_rgb(0_0_0/0.5)]" style={{ left: 8, top: 146, width: 94, height: 20 }}>
                <span data-a="btnLabel" className="h-1 w-10 rounded-full bg-(--bg)/80" />
                <span data-a="btnDone" className="absolute grid place-items-center" style={{ opacity: 0 }}>
                  <CheckIcon weight="bold" className="size-3 text-(--bg)" />
                </span>
              </span>
            </div>
            <div data-a="notif" className="absolute inset-x-1 top-6 z-10" style={{ transform: 'translateY(-52px)' }}>
              <div className="tile flex items-center gap-1.5 rounded-xl p-1.5">
                <img src="/icon-512.png" alt="" width={16} height={16} className="size-4 rounded-[5px]" />
                <span className="flex-1">
                  <span className="block h-1 w-3/4 rounded-full bg-(--fg)/60" />
                  <span className={`mt-0.5 block h-1 w-1/2 ${BAR}`} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Tap a="tap1" x={170} y={174} />
      <Tap a="tap2" x={170} y={207} />
      <div className="tile absolute z-10 flex items-center gap-1 rounded-xl px-2.5 py-2" style={{ left: 14, top: 58 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} data-a={`s${i}`} className="block">
            <StarIcon weight="fill" className="size-3 text-[#f59e0b]" />
          </span>
        ))}
      </div>
      {[
        { icon: AppleLogoIcon, label: 'App Store', y: 140 },
        { icon: GooglePlayLogoIcon, label: 'Google Play', y: 178 },
      ].map((s, i) => (
        <div key={s.label} data-a={`store${i}`} className="tile absolute z-10 flex items-center gap-1.5 rounded-xl px-2.5 py-1.5" style={{ left: 238, top: s.y }}>
          <s.icon weight="fill" className="size-3.5" />
          <span className="text-[10px] font-semibold whitespace-nowrap">{s.label}</span>
        </div>
      ))}
      <span data-a="flutter" className="absolute z-10" style={{ left: 254, top: 34 }}>
        <span className="block -rotate-6">
          <Chip slug="flutter" />
        </span>
      </span>
    </Stage>
  );
}

const CMDS = [
  { text: 'docker build -t defeat/api .', t: 0.02 },
  { text: 'kubectl rollout status deploy/api', t: 0.29 },
  { text: 'aws s3 sync ./dist s3://defeat', t: 0.57 },
  { text: 'wrangler deploy', t: 0.84 },
];
const active = (t0: number, t1: number) => tl({ opacity: 0 }, [t0, 0.03, { opacity: 1 }], [t1, 0.03, { opacity: 0 }]);

const OPS: Tracks = {
  prog: tl({ transform: 'scaleX(0)', opacity: 1 }, [0.14, 0.14, { transform: 'scaleX(0.3333)' }], [0.42, 0.14, { transform: 'scaleX(0.6667)' }], [0.7, 0.14, { transform: 'scaleX(1)' }], [0.92, 0.05, { opacity: 0 }], [0.97, 0.01, { transform: 'scaleX(0)' }], [0.98, 0.02, { opacity: 1 }]),
  pk: tl({ transform: 'translateX(0px)', opacity: 0 }, [0.12, 0.02, { opacity: 1 }], [0.14, 0.14, { transform: 'translateX(140px)' }], [0.42, 0.14, { transform: 'translateX(280px)' }], [0.7, 0.14, { transform: 'translateX(420px)' }], [0.86, 0.03, { opacity: 0 }], [0.97, 0.01, { transform: 'translateX(0px)' }]),
  a0: active(0.0, 0.12),
  a1: active(0.27, 0.4),
  a2: active(0.55, 0.68),
  a3: active(0.83, 0.94),
  c0: bump(0.005),
  c1: bump(0.28),
  c2: bump(0.56),
  c3: bump(0.84),
  wave: tl({ opacity: 0, transform: 'scale(1)' }, [0.85, 0.01, { opacity: 0.7 }], [0.86, 0.1, { opacity: 0, transform: 'scale(2.4)' }, E.out], [0.97, 0.01, { transform: 'scale(1)' }]),
  body: tl({ opacity: 1 }, [0.93, 0.04, { opacity: 0 }], [0.98, 0.02, { opacity: 1 }]),
  deploying: tl({ opacity: 1 }, [0.9, 0.03, { opacity: 0 }], [0.97, 0.02, { opacity: 1 }]),
  live: tl({ opacity: 0 }, [0.9, 0.03, { opacity: 1 }], [0.97, 0.02, { opacity: 0 }]),
  ...Object.fromEntries(
    CMDS.flatMap((c, i) => {
      const n = c.text.length;
      const d = Math.min(0.1, n * 0.0035);
      return [
        [`p${i}`, tl({ opacity: 0 }, [c.t, 0.005, { opacity: 1 }], [0.97, 0.005, { opacity: 0 }])],
        [`t${i}`, tl({ width: '0ch' }, [c.t, d, { width: `${n}ch` }, `steps(${n})`], [0.97, 0.005, { width: '0ch' }])],
        [`k${i}`, tl({ opacity: 0 }, [c.t, 0.005, { opacity: 1 }], [c.t + d, 0.005, { opacity: 0 }])],
        [`ok${i}`, tl({ opacity: 0, transform: 'scale(0.4)' }, [c.t + d + 0.01, 0.03, { opacity: 1, transform: 'scale(1)' }, E.back], [0.97, 0.005, { opacity: 0, transform: 'scale(0.4)' }])],
      ];
    }),
  ),
};

function Pipeline() {
  const nodes = [
    { slug: 'docker', name: 'Docker' },
    { slug: 'kubernetes', name: 'Kubernetes' },
    { slug: 'aws', name: 'AWS' },
    { slug: 'cloudflare', name: 'Cloudflare' },
  ];
  return (
    <Stage w={560} T={8000} tracks={OPS}>
      <span className="absolute h-px bg-(--fg)/12" style={{ left: 70, top: 56, width: 420 }} />
      <span data-a="prog" className="absolute h-0.5 origin-left bg-linear-to-r from-[#e72023]/40 to-[#e72023]" style={{ left: 70, top: 55.5, width: 420 }} />
      <span data-a="pk" className="absolute z-10 size-2 rounded-full bg-[#e72023] shadow-[0_0_12px_3px_rgb(231_32_35/0.7)]" style={{ left: 66, top: 52, opacity: 0 }} />
      {nodes.map((n, i) => (
        <div key={n.slug} className="absolute flex w-24 flex-col items-center gap-2" style={{ left: 70 + i * 140 - 48, top: 34 }}>
          <span className="relative">
            {i === 3 && <span data-a="wave" className="absolute inset-0 rounded-xl ring-2 ring-[#e72023]/60" style={{ opacity: 0 }} />}
            <span data-a={`a${i}`} className="absolute -inset-1 rounded-[14px] shadow-[0_0_0_2px_rgb(231_32_35/0.55),0_0_22px_2px_rgb(231_32_35/0.35)]" style={{ opacity: 0 }} />
            <span data-a={`c${i}`} className="block">
              <Chip slug={n.slug} />
            </span>
          </span>
          <span className="text-[11px] font-medium text-(--fg)/55">{n.name}</span>
        </div>
      ))}
      <div className="tile overflow-hidden rounded-xl font-mono text-[10.5px]" style={at(100, 112, 360, 116)}>
        <div className="flex h-6 items-center gap-1 border-b border-(--tile-ring) px-3">
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span className="size-1.5 rounded-full bg-(--fg)/15" />
          <span className="ml-2 text-[9px] text-(--fg)/40">deploy.log</span>
          <span className="relative ml-auto h-4 w-20 text-[9px] font-semibold">
            <span data-a="deploying" className="absolute inset-0 flex items-center justify-end gap-1 text-[#d97706] dark:text-[#fbbf24]">
              <span className="size-1.5 animate-pulse rounded-full bg-current" />
              deploying
            </span>
            <span data-a="live" className="absolute inset-0 flex items-center justify-end gap-1 text-[#16a34a] dark:text-[#4ade80]" style={{ opacity: 0 }}>
              <span className="size-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor]" />
              live
            </span>
          </span>
        </div>
        <div data-a="body" className="px-3 pt-2">
          {CMDS.map((c, i) => (
            <p key={c.text} className="flex h-[19px] items-center gap-2 text-(--fg)/65">
              <span data-a={`p${i}`} className="text-[#e72023]" style={{ opacity: 0 }}>
                $
              </span>
              <span data-a={`t${i}`} className="block overflow-hidden whitespace-nowrap" style={{ width: 0 }}>
                {c.text}
              </span>
              <span data-a={`k${i}`} className="-ml-1.5 h-3 w-1.5 bg-(--fg)/60" style={{ opacity: 0 }} />
              <span data-a={`ok${i}`} className="ml-auto" style={{ opacity: 0 }}>
                <CheckIcon weight="bold" className="size-3 text-[#22c55e]" />
              </span>
            </p>
          ))}
        </div>
      </div>
    </Stage>
  );
}

const lift = (t0: number, t1: number) => tl({ opacity: 0 }, [t0, 0.02, { opacity: 1 }], [t1, 0.03, { opacity: 0 }]);
const flashDot = (t: number) => tl({ transform: 'scale(1)' }, [t, 0.03, { transform: 'scale(2)' }, E.out], [t + 0.03, 0.07, { transform: 'scale(1)' }]);
const P = (x: number, y: number, r = 0, s = 1) => ({ transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})` });

const TEAM: Tracks = {
  A: tl(P(0, 0), [0.08, 0.02, P(0, -4, 2, 1.04)], [0.1, 0.2, P(140, 54, 2, 1.04)], [0.3, 0.03, P(140, 58), E.out], [0.62, 0.08, P(140, 0), E.out]),
  B: tl({ ...P(0, 0), opacity: 1 }, [0.38, 0.02, P(0, -4, 2, 1.04)], [0.4, 0.18, P(140, -4, 2, 1.04)], [0.58, 0.03, P(140, 0), E.out], [0.88, 0.06, { ...P(140, 0, 0, 0.94), opacity: 0 }], [0.99, 0.01, P(0, 0)]),
  N: tl({ opacity: 0, transform: 'translateY(-14px)' }, [0.72, 0.08, { opacity: 1, transform: 'translateY(0px)' }, E.out]),
  la: lift(0.08, 0.3),
  lb: lift(0.38, 0.58),
  cur: tl(
    { transform: 'translate(60px,90px) scale(1)', opacity: 0 },
    [0.02, 0.06, { transform: 'translate(0px,0px) scale(1)', opacity: 1 }, E.out],
    [0.08, 0.02, { transform: 'translate(0px,-4px) scale(0.85)' }],
    [0.1, 0.2, { transform: 'translate(140px,54px) scale(0.85)' }],
    [0.3, 0.03, { transform: 'translate(140px,58px) scale(1)' }, E.out],
    [0.33, 0.05, { transform: 'translate(140px,0px) scale(1)' }],
    [0.38, 0.02, { transform: 'translate(140px,-4px) scale(0.85)' }],
    [0.4, 0.18, { transform: 'translate(280px,-4px) scale(0.85)' }],
    [0.58, 0.03, { transform: 'translate(280px,0px) scale(1)' }, E.out],
    [0.64, 0.08, { transform: 'translate(330px,60px) scale(1)', opacity: 0 }],
    [0.98, 0.01, { transform: 'translate(60px,90px) scale(1)' }],
  ),
  d1: flashDot(0.32),
  d2: flashDot(0.6),
  d0: flashDot(0.79),
  ...Object.fromEntries([0, 1, 2].map((i) => [`ty${i}`, blink(8, i * 0.15)])),
};

function KCard({ hot, typing, a }: { hot?: boolean; typing?: boolean; a?: string }) {
  return (
    <div className="tile relative h-[52px] w-[108px] rounded-lg p-2">
      {a && <span data-a={a} className="absolute -inset-px rounded-lg shadow-[0_0_0_1.5px_rgb(231_32_35/0.7),0_16px_28px_-10px_rgb(0_0_0/0.4)]" style={{ opacity: 0 }} />}
      <span className="block h-1.5 w-4/5 rounded-full bg-(--fg)/45" />
      <span className={`mt-1 block h-1 w-1/2 ${BAR}`} />
      <span className="mt-2 flex items-center justify-between">
        {typing ? (
          <span className="flex gap-0.5">
            {[0, 1, 2].map((i) => (
              <span key={i} data-a={`ty${i}`} className="size-1 rounded-full bg-(--fg)/70" />
            ))}
          </span>
        ) : (
          <span className={`h-2.5 w-7 rounded ${hot ? 'bg-[#e72023]/15' : 'bg-(--fg)/[0.06]'}`} />
        )}
        <span className={`size-3.5 rounded-full ${hot ? 'bg-linear-to-b from-[#ff5a5f] to-[#c8102e]' : 'bg-linear-to-b from-(--fg)/15 to-(--fg)/30'}`} />
      </span>
    </div>
  );
}

function Board() {
  const cols = [20, 160, 300];
  const SLOT = 'absolute h-[52px] w-[108px] rounded-lg border border-dashed border-(--fg)/15';
  return (
    <Stage w={440} T={8000} tracks={TEAM}>
      {cols.map((x, i) => (
        <div key={x} className="absolute rounded-xl bg-(--fg)/[0.035] shadow-[inset_0_0_0_1px_var(--tile-ring)]" style={at(x, 36, 120, 196)}>
          <span className="absolute flex items-center gap-1.5" style={{ left: 8, top: 10 }}>
            <span data-a={`d${i}`} className={`size-1.5 rounded-full ${['bg-(--fg)/30', 'bg-[#f59e0b]', 'bg-[#22c55e]'][i]}`} />
            <span className={`h-1 w-10 ${BAR}`} />
          </span>
        </div>
      ))}
      <span className={SLOT} style={{ left: 166, top: 122 }} />
      <span className={SLOT} style={{ left: 306, top: 64 }} />
      <span className="absolute" style={{ left: 26, top: 122 }}>
        <KCard typing />
      </span>
      <span className="absolute" style={{ left: 306, top: 122 }}>
        <KCard />
      </span>
      <span data-a="N" className="absolute" style={{ left: 26, top: 64 }}>
        <KCard hot />
      </span>
      <span data-a="B" className="absolute z-10" style={{ left: 166, top: 64 }}>
        <KCard hot a="lb" />
      </span>
      <span data-a="A" className="absolute z-20" style={{ left: 26, top: 64 }}>
        <KCard hot a="la" />
      </span>
      <Pointer a="cur" x={110} y={94} />
    </Stage>
  );
}

const FILES: Tracks = {
  zip: tl({ transform: 'translateY(64px)' }, [0.02, 0.1, { transform: 'translateY(0px)' }, E.back], [0.86, 0.08, { transform: 'translateY(64px)' }]),
  bar: tl({ transform: 'scaleX(0)', opacity: 1 }, [0.12, 0.26, { transform: 'scaleX(1)' }, 'cubic-bezier(0.4,0,0.2,1)'], [0.38, 0.03, { opacity: 0 }], [0.96, 0.01, { transform: 'scaleX(0)' }], [0.97, 0.01, { opacity: 1 }]),
  size: tl({ opacity: 1 }, [0.39, 0.03, { opacity: 0 }], [0.96, 0.02, { opacity: 1 }]),
  ok: tl({ opacity: 0, transform: 'scale(0.4)' }, [0.4, 0.04, { opacity: 1, transform: 'scale(1)' }, E.back], [0.96, 0.01, { opacity: 0, transform: 'scale(0.4)' }]),
  cfg: tl({ transform: 'translateY(46px)', opacity: 0 }, [0.44, 0.1, { transform: 'translateY(0px)', opacity: 1 }, E.back], [0.8, 0.06, { transform: 'translateY(46px)', opacity: 0 }]),
  doc: tl({ transform: 'translateY(92px)', opacity: 0 }, [0.47, 0.11, { transform: 'translateY(0px)', opacity: 1 }, E.back], [0.78, 0.07, { transform: 'translateY(92px)', opacity: 0 }]),
  i0: bump(0.62, 1.25),
  i1: bump(0.67, 1.25),
  i2: bump(0.72, 1.25),
  lip: tl({ opacity: 0 }, [0, 0.05, { opacity: 1 }], [0.05, 0.12, { opacity: 0 }], [0.82, 0.05, { opacity: 1 }], [0.87, 0.12, { opacity: 0 }]),
  box: tl({ transform: 'scale(1,1)' }, [0.1, 0.03, { transform: 'scale(1.03,0.96)' }, E.out], [0.13, 0.08, { transform: 'scale(1,1)' }, E.back], [0.93, 0.03, { transform: 'scale(1.03,0.96)' }, E.out], [0.96, 0.04, { transform: 'scale(1,1)' }, E.back]),
  flapL: tl({ transform: 'rotate(0deg)' }, [0.1, 0.04, { transform: 'rotate(-6deg)' }, E.out], [0.14, 0.1, { transform: 'rotate(0deg)' }, E.back], [0.44, 0.04, { transform: 'rotate(-4deg)' }, E.out], [0.48, 0.1, { transform: 'rotate(0deg)' }, E.back]),
  flapR: tl({ transform: 'rotate(0deg)' }, [0.1, 0.04, { transform: 'rotate(6deg)' }, E.out], [0.14, 0.1, { transform: 'rotate(0deg)' }, E.back], [0.44, 0.04, { transform: 'rotate(4deg)' }, E.out], [0.48, 0.1, { transform: 'rotate(0deg)' }, E.back]),
};

function FileRow({ icon: I, name, size, hot, i }: { icon: typeof FileZipIcon; name: string; size: string; hot?: boolean; i: number }) {
  return (
    <div className="tile relative flex h-10 items-center gap-2.5 overflow-hidden rounded-xl px-2.5">
      <span data-a={`i${i}`} className={`grid size-6 place-items-center rounded-md ${hot ? 'bg-[#e72023]/12' : 'bg-(--fg)/[0.06]'}`}>
        <I weight="duotone" className={`size-4 ${hot ? 'text-[#e72023]' : 'text-(--fg)/55'}`} />
      </span>
      <span className="flex-1 text-[11px] font-semibold whitespace-nowrap">{name}</span>
      {hot ? (
        <span className="relative grid h-4 w-12 place-items-center">
          <span data-a="size" className="absolute right-0 text-[10px] text-(--fg)/45 tabular-nums">
            {size}
          </span>
          <span data-a="ok" className="absolute right-0 grid size-4 place-items-center rounded-full bg-[#22c55e] text-white" style={{ opacity: 0 }}>
            <CheckIcon weight="bold" className="size-2.5" />
          </span>
        </span>
      ) : (
        <span className="text-[10px] text-(--fg)/45 tabular-nums">{size}</span>
      )}
      {hot && <span data-a="bar" className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[#e72023]" />}
    </div>
  );
}

const SHADE = (pct: number) => ({ fill: `color-mix(in srgb, var(--tile-a) ${100 - pct}%, var(--fg))` });

function Files() {
  return (
    <Stage w={340} T={8000} tracks={FILES}>
      <svg width="340" height="256" className="absolute inset-0" aria-hidden>
        <defs>
          <radialGradient id="box-glow" cx="0.5" cy="1" r="0.7">
            <stop offset="0" stopColor="#e72023" stopOpacity="0.7" />
            <stop offset="1" stopColor="#e72023" stopOpacity="0" />
          </radialGradient>
        </defs>
        <polygon points="86,178 170,178 166,150 76,148" style={SHADE(16)} stroke="var(--tile-ring)" />
        <polygon points="170,178 254,178 264,148 174,150" style={SHADE(12)} stroke="var(--tile-ring)" />
        <polygon points="86,178 254,178 270,196 70,196" style={SHADE(22)} />
        <polygon data-a="lip" points="86,178 254,178 270,196 70,196" fill="url(#box-glow)" style={{ opacity: 0 }} />
      </svg>
      <div data-a="doc" className="absolute scale-90 opacity-70" style={{ left: 70, top: 52, width: 200 }}>
        <FileRow icon={FileTextIcon} name="README.md" size="6 KB" i={0} />
      </div>
      <div data-a="cfg" className="absolute scale-95" style={{ left: 70, top: 96, width: 200 }}>
        <FileRow icon={FileCodeIcon} name="docker-compose.yml" size="2 KB" i={1} />
      </div>
      <div data-a="zip" className="absolute" style={{ left: 70, top: 140, width: 200 }}>
        <FileRow icon={FileZipIcon} name="source.zip" size="24.3 MB" hot i={2} />
      </div>
      <div data-a="box" className="absolute inset-0 origin-[170px_256px]">
        <svg width="340" height="256" className="absolute inset-0 overflow-visible" aria-hidden>
          <defs>
            <linearGradient id="box-front" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--tile-a)" />
              <stop offset="1" stopColor="var(--tile-b)" />
            </linearGradient>
          </defs>
          <g data-a="flapL" style={{ transformOrigin: '78px 187px' }}>
            <polygon points="70,196 86,178 48,180 26,200" style={SHADE(8)} stroke="var(--tile-ring)" strokeLinejoin="round" />
          </g>
          <g data-a="flapR" style={{ transformOrigin: '262px 187px' }}>
            <polygon points="270,196 254,178 292,180 314,200" style={SHADE(8)} stroke="var(--tile-ring)" strokeLinejoin="round" />
          </g>
          <rect x="70" y="196" width="200" height="70" fill="url(#box-front)" stroke="var(--tile-ring)" />
          <polygon points="70,196 270,196 278,216 62,216" style={SHADE(3)} stroke="var(--tile-ring)" strokeLinejoin="round" />
          <rect x="160" y="196" width="20" height="20" fill="#e72023" fillOpacity="0.85" />
          <rect x="160" y="216" width="20" height="40" fill="#e72023" fillOpacity="0.85" />
          <line x1="70" y1="196" x2="270" y2="196" stroke="white" strokeOpacity="0.5" />
        </svg>
        <img src="/defeat-text.png" alt="" width={68} height={14} className="absolute h-3.5 w-auto opacity-80" style={{ left: 86, top: 230 }} />
        <span className="absolute flex gap-1" style={{ left: 214, top: 228 }}>
          <span className="h-3 w-0.5 rounded-full bg-(--fg)/30" />
          <span className="h-3 w-0.5 rounded-full bg-(--fg)/30" />
          <span className="h-3 w-0.5 rounded-full bg-(--fg)/30" />
          <span className="h-3 w-0.5 rounded-full bg-(--fg)/30" />
        </span>
      </div>
    </Stage>
  );
}

export const SERVICE_ART: Record<Slug, () => ReactNode> = {
  'custom-software': System,
  'web-development': Browser,
  'mobile-apps': Phone,
  'dedicated-team': Board,
  'source-code-solutions': Files,
  'cloud-devops': Pipeline,
};

const CARDS: { slug: Slug; span: string; art: () => ReactNode }[] = [
  { slug: 'custom-software', span: 'lg:col-span-4', art: System },
  { slug: 'web-development', span: 'lg:col-span-2', art: Browser },
  { slug: 'mobile-apps', span: 'lg:col-span-2', art: Phone },
  { slug: 'cloud-devops', span: 'lg:col-span-4', art: Pipeline },
  { slug: 'dedicated-team', span: 'lg:col-span-3', art: Board },
  { slug: 'source-code-solutions', span: 'lg:col-span-3', art: Files },
];

export function ServicesSection({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <section id="services" className="mx-auto max-w-7xl scroll-mt-24 overflow-x-clip px-6 py-24">
      <h2 style={{ '--rx': '-48px' } as CSSProperties} className="reveal-x text-4xl font-semibold tracking-tight font-stretch-125% sm:text-5xl">{t.nav.services}</h2>
      <p style={{ '--rx': '-32px', animationRange: 'entry 15% cover 40%' } as CSSProperties} className="reveal-x mt-4 max-w-xl text-lg text-(--fg)/60">{t.header.servicesIntro}</p>
      <ul className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
        {CARDS.map(({ slug, span, art: Art }, i) => (
          <li key={slug} className={`reveal-x min-w-0 ${span}`} style={{ '--rx': i % 2 ? '64px' : '-64px', animationRange: `entry ${(i % 2) * 8}% cover ${35 + (i % 2) * 6}%` } as CSSProperties}>
            <a
              href={`/services/${slug}`}
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
                e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
              }}
              className="group relative flex h-full flex-col rounded-[26px] bg-(--island) p-2 [box-shadow:var(--card-shadow)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e72023]"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 z-40 rounded-[26px] p-px opacity-0 transition-opacity duration-500 [background:radial-gradient(320px_circle_at_var(--mx)_var(--my),rgb(231_32_35/0.7),transparent_70%)] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] group-hover:opacity-100"
              />
              <div aria-hidden className="panel relative flex h-64 items-center justify-center overflow-hidden rounded-[20px] text-(--fg)">
                <Art />
              </div>
              <div className="flex flex-1 items-start justify-between gap-6 px-4 pt-5 pb-4">
                <div>
                  <h3 className="text-[17px] font-semibold tracking-tight">{t.services[slug].title}</h3>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-(--fg)/55">{t.services[slug].summary}</p>
                </div>
                <ArrowUpRightIcon weight="bold" className="mt-1 size-4 shrink-0 text-(--fg)/30 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#e72023]" />
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
