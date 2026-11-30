import { ArrowsClockwiseIcon, CheckCircleIcon, CheckIcon, CursorIcon, FrameCornersIcon, PenNibIcon, ShapesIcon, TextTIcon } from '@phosphor-icons/react';
import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { TEXT, type Lang } from '../i18n';
import { BAR, E, Pointer, Stage, at, bob, bump, tl, type Step, type Tracks } from './ServicesSection';

const W = 480;
const H = 288;
const T = 8000;

const rad = (d: number) => (d * Math.PI) / 180;
const corner = (x: number, y: number, r: number, dx: number, dy: number) => {
  const c = Math.cos(rad(r));
  const s = Math.sin(rad(r));
  return [x + 75 + dx * c - dy * s, y + 29 + dx * s + dy * c];
};

const NOTES = [
  { label: 'User Research', x: -24, y: 120, r: 9 },
  { label: 'Journey Mapping', x: 132, y: 104, r: -4, k: 0.14 },
  { label: 'Information Architecture', x: 304, y: 92, r: 4, k: 0.32 },
  { label: 'Wireframes', x: 8, y: 206, r: -3 },
  { label: 'User Persona', x: 176, y: 190, r: 3, k: 0.5 },
  { label: 'User Flow', x: 352, y: 176, r: 6, k: 0.68 },
];
const HITS = NOTES.filter((n) => n.k).map((n) => ({ k: n.k!, p: corner(n.x, n.y, n.r, 60, -14) }));
const tr = ([x, y]: number[], s = 1) => ({ transform: `translate(${x}px,${y}px) scale(${s})` });

const DISCOVERY: Tracks = {
  board: bob(4, 1),
  arrow: tl({ strokeDashoffset: '1', opacity: 1 }, [0.02, 0.12, { strokeDashoffset: '0' }, E.out], [0.9, 0.05, { opacity: 0 }], [0.96, 0.01, { strokeDashoffset: '1' }], [0.97, 0.03, { opacity: 1 }]),
  cur: tl(
    { ...tr([520, 320]), opacity: 0 },
    ...HITS.flatMap(({ k, p }, i) => [
      [k - 0.1, 0.08, { ...tr(p), opacity: 1 }, i ? E.io : E.out] as Step,
      [k - 0.02, 0.02, tr(p, 0.8)] as Step,
      [k, 0.03, tr(p)] as Step,
    ]),
    [0.74, 0.12, { ...tr([520, 320]), opacity: 0 }],
  ),
  ...Object.fromEntries(
    NOTES.flatMap((n, i) =>
      n.k
        ? [
            [`dot${i}`, tl({ transform: 'scale(0)' }, [n.k, 0.05, { transform: 'scale(1)' }, E.back], [0.9, 0.04, { transform: 'scale(0)' }])],
            [`note${i}`, bump(n.k - 0.005, 1.04)],
          ]
        : [],
    ),
  ),
};

function Discovery() {
  return (
    <Stage w={W} h={H} T={T} tracks={DISCOVERY}>
      <div data-a="board" className="absolute inset-0">
        <img src="/defeat-text.png" alt="" width={107} height={22} className="absolute h-[22px] w-auto" style={{ left: 186, top: 26 }} />
        <svg width={W} height={H} className="absolute inset-0 overflow-visible text-(--fg)/50" fill="none" aria-hidden>
          <path data-a="arrow" d="M250 56c12 8 8 20-2 24s-10 14 0 22l-6 -2m6 2l1 -6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" />
        </svg>
        {NOTES.map((n, i) => (
          <div key={n.label} className="absolute" style={{ ...at(n.x, n.y, 150, 58), rotate: `${n.r}deg` }}>
            <div data-a={`note${i}`} className="tile relative size-full rounded-xl px-3 py-2.5">
              <p className="text-[10px] font-semibold whitespace-nowrap">{n.label}</p>
              <span className={`mt-2 block h-1.5 w-4/5 ${BAR}`} />
              <span className={`mt-1 block h-1.5 w-3/5 ${BAR}`} />
              {n.k && <span data-a={`dot${i}`} className="absolute top-[10px] right-[10px] size-2.5 rounded-full bg-[#e72023] shadow-[0_0_0_3px_rgb(231_32_35/0.2)]" style={{ transform: 'scale(0)' }} />}
            </div>
          </div>
        ))}
        <Pointer a="cur" x={0} y={0} />
      </div>
    </Stage>
  );
}

const FOLDERS = [
  { label: 'Wireframes', sub: 'Low fidelity', x: 36, y: 78, r: -10, c: 'from-[#5eead4] to-[#0d9488]', back: 'bg-[#0f766e]', t: 0.08 },
  { label: 'Design System', sub: 'Tokens, components', x: 180, y: 38, r: 0, c: 'from-[#ff6b6f] to-[#c8102e]', back: 'bg-[#8f0b1d]', t: 0.22 },
  { label: 'UI Screens', sub: 'High fidelity', x: 324, y: 74, r: 9, c: 'from-[#a5b4fc] to-[#4f46e5]', back: 'bg-[#3730a3]', t: 0.36 },
];
const TOOLS = [CursorIcon, FrameCornersIcon, ShapesIcon, PenNibIcon, TextTIcon];
const SWATCH = 'M228 214C214 160 250 132 240 104';

const DESIGN: Tracks = {
  f0: bob(4, 2),
  f2: bob(-4, 2),
  ...Object.fromEntries(FOLDERS.map((f, i) => [`paper${i}`, tl({ transform: 'translateY(0px)' }, [f.t, 0.06, { transform: 'translateY(-14px)' }, E.back], [f.t + 0.2, 0.06, { transform: 'translateY(0px)' }])])),
  sel: tl(
    { transform: 'translateX(0px)' },
    [0.12, 0.04, { transform: 'translateX(22px)' }, E.out],
    [0.28, 0.04, { transform: 'translateX(44px)' }, E.out],
    [0.44, 0.04, { transform: 'translateX(66px)' }, E.out],
    [0.56, 0.04, { transform: 'translateX(88px)' }, E.out],
    [0.9, 0.05, { transform: 'translateX(0px)' }],
  ),
  swatch: tl({ offsetDistance: '0%', opacity: 0, transform: 'scale(1)' }, [0.6, 0.02, { opacity: 1 }], [0.62, 0.12, { offsetDistance: '100%', transform: 'scale(0.55)' }, E.io], [0.74, 0.02, { opacity: 0 }], [0.8, 0.01, { offsetDistance: '0%', transform: 'scale(1)' }]),
  recv: bump(0.74, 1.08),
  ws: bump(0.58, 1.02),
};

function Folder({ f, i }: { f: (typeof FOLDERS)[number]; i: number }) {
  return (
    <div className="absolute" style={{ ...at(f.x, f.y, 120, 88), rotate: `${f.r}deg` }}>
      <div data-a={`f${i}`} className="size-full">
        <div data-a={i === 1 ? 'recv' : undefined} className="relative size-full">
          <div className={`absolute inset-x-0 top-2 bottom-0 rounded-xl ${f.back}`} />
          <div className={`absolute top-0 left-0 h-4 w-12 rounded-t-lg ${f.back}`} />
          <div data-a={`paper${i}`} className="absolute inset-x-3 top-3 bottom-6">
            <div className="absolute inset-0 rotate-[-4deg] rounded-md bg-white/90 shadow-sm" />
            <div className="absolute inset-0 rounded-md bg-white p-2 shadow-sm">
              <span className="block h-1 w-3/4 rounded-full bg-black/15" />
              <span className="mt-1 block h-1 w-1/2 rounded-full bg-black/10" />
            </div>
          </div>
          <div className={`absolute inset-x-0 top-7 bottom-0 rounded-xl bg-linear-to-b ${f.c} p-2.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.45),0_14px_24px_-12px_rgb(0_0_0/0.45)]`}>
            <p className="mt-5 text-[12px] font-semibold tracking-tight text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.15)]">{f.label}</p>
            <p className="text-[8px] text-white/80">{f.sub}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Design() {
  return (
    <Stage w={W} h={H} T={T} tracks={DESIGN}>
      {FOLDERS.map((f, i) => (
        <Folder key={f.label} f={f} i={i} />
      ))}
      <div data-a="ws" className="tile absolute flex items-center gap-3 rounded-2xl p-2.5" style={at(100, 178, 280, 92)}>
        <span className="grid size-[72px] shrink-0 place-items-center rounded-xl bg-[#e72023]/[0.07]">
          <img src="/tech/figma.svg" alt="" width={28} height={28} className="size-8" />
        </span>
        <span className="flex-1">
          <span className="block text-[12px] font-semibold">Design Workspace</span>
          <span className="block text-[10px] text-(--fg)/55">Build and documented in Figma</span>
          <span className="relative mt-2.5 flex gap-1.5">
            <span data-a="sel" className="absolute top-0 left-0 z-10 size-4 rounded-[5px] ring-[1.5px] ring-[#e72023]" />
            {TOOLS.map((I, i) => (
              <span key={i} className="relative grid size-4 place-items-center rounded-[5px] bg-(--tile-a) shadow-[0_0_0_1px_var(--tile-ring),0_1px_2px_rgb(0_0_0/0.08)]">
                <I weight="fill" className="size-2.5 text-[#e72023]" />
              </span>
            ))}
          </span>
        </span>
      </div>
      <span
        data-a="swatch"
        className="tile absolute top-0 left-0 z-10 flex gap-1 rounded-lg p-1.5"
        style={{ offsetPath: `path("${SWATCH}")`, offsetRotate: '0deg', offsetAnchor: '50% 50%', opacity: 0 }}
      >
        {['bg-[#e72023]', 'bg-[#0f172a]', 'bg-[#f59e0b]'].map((c) => (
          <span key={c} className={`size-3 rounded-full ${c}`} />
        ))}
      </span>
    </Stage>
  );
}

type Tok = [string, string?];
const C = {
  kw: 'text-[#c026d3] dark:text-[#e879f9]',
  fn: 'text-[#2563eb] dark:text-[#60a5fa]',
  str: 'text-[#ea580c] dark:text-[#fb923c]',
  com: 'text-(--fg)/35',
};
const CODE: (Tok[] | null)[] = [
  [['import', C.kw], [' { db } '], ['from', C.kw], [' "@/lib/db"', C.str], [';']],
  null,
  [['export async function', C.kw], [' getUser', C.fn], ['(id: '], ['string', C.kw], [') {']],
  [['  '], ['const', C.kw], [' user = '], ['await', C.kw], [' db.user.'], ['find', C.fn], ['(id);']],
  [['  '], ['return', C.kw], [' user;']],
  [['}']],
  null,
  [['// Output', C.com]],
  [['{ '], ['"id"', C.str], [': '], ['"u_42"', C.str], [', '], ['"plan"', C.str], [': '], ['"pro"', C.str], [' }']],
];
const TYPED = [0, 2, 3, 4, 5];
const STARTS = [0.04, 0.16, 0.3, 0.44, 0.5];
const LINE_H = 18;

const DEV: Tracks = {
  body: tl({ opacity: 1 }, [0.91, 0.05, { opacity: 0 }], [0.98, 0.02, { opacity: 1 }]),
  hl: tl(
    { transform: 'translateY(0px)', opacity: 1 },
    ...TYPED.slice(1).map((l, i) => [STARTS[i + 1], 0.03, { transform: `translateY(${l * LINE_H}px)` }, E.out] as Step),
    [0.56, 0.04, { opacity: 0 }],
    [0.97, 0.01, { transform: 'translateY(0px)' }],
    [0.98, 0.02, { opacity: 1 }],
  ),
  ...Object.fromEntries(
    TYPED.flatMap((l, i) => {
      const n = CODE[l]!.reduce((s, [t]) => s + t.length, 0);
      const t = STARTS[i];
      const d = Math.min(0.1, n * 0.0028);
      return [
        [`ln${l}`, tl({ width: '0ch' }, [t, d, { width: `${n}ch` }, `steps(${n})`], [0.97, 0.005, { width: '0ch' }])],
        [`ca${l}`, tl({ opacity: 0 }, [t, 0.005, { opacity: 1 }], [t + d + 0.01, 0.005, { opacity: 0 }])],
      ];
    }),
  ),
  out7: tl({ opacity: 0, transform: 'translateY(6px)' }, [0.6, 0.05, { opacity: 1, transform: 'translateY(0px)' }, E.out], [0.97, 0.01, { opacity: 0, transform: 'translateY(6px)' }]),
  out8: tl({ opacity: 0, transform: 'translateY(6px)' }, [0.64, 0.05, { opacity: 1, transform: 'translateY(0px)' }, E.out], [0.97, 0.01, { opacity: 0, transform: 'translateY(6px)' }]),
  building: tl({ opacity: 1 }, [0.68, 0.03, { opacity: 0 }], [0.97, 0.02, { opacity: 1 }]),
  passed: tl({ opacity: 0, transform: 'translateY(4px)' }, [0.69, 0.04, { opacity: 1, transform: 'translateY(0px)' }, E.out], [0.95, 0.03, { opacity: 0 }]),
};

function Dev() {
  return (
    <Stage w={W} h={H} T={T} tracks={DEV}>
      <div className="tile absolute overflow-hidden rounded-xl font-mono text-[11px]" style={at(24, 26, 432, 236)}>
        <div className="flex h-7 items-center gap-1 border-b border-(--tile-ring) px-3">
          <span className="size-2 rounded-full bg-[#ff5f57]" />
          <span className="size-2 rounded-full bg-[#febc2e]" />
          <span className="size-2 rounded-full bg-[#28c840]" />
          <span className="mx-auto text-[10px] text-(--fg)/45">services/user.ts</span>
        </div>
        <div data-a="body" className="absolute inset-x-0 top-9">
          <span data-a="hl" className="absolute inset-x-0 top-0 bg-[#e72023]/[0.06] shadow-[inset_2px_0_0_#e72023]" style={{ height: LINE_H }} />
          {CODE.map((line, l) => (
            <div key={l} data-a={l >= 7 ? `out${l}` : undefined} className="relative flex items-center" style={{ height: LINE_H }}>
              <span className="w-9 shrink-0 pr-3 text-right text-(--fg)/25 tabular-nums">{l + 1}</span>
              {line && (
                <>
                  <span data-a={TYPED.includes(l) ? `ln${l}` : undefined} className="block overflow-hidden whitespace-pre text-(--fg)/80">
                    {line.map(([t, c], j) => (
                      <span key={j} className={c}>
                        {t}
                      </span>
                    ))}
                  </span>
                  {TYPED.includes(l) && <span data-a={`ca${l}`} className="h-3.5 w-[2px] bg-[#e72023]" style={{ opacity: 0 }} />}
                </>
              )}
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex h-7 items-center border-t border-(--tile-ring) px-3 text-[10px]">
          <span className="text-(--fg)/45">TypeScript</span>
          <span className="relative ml-auto h-4 w-32">
            <span data-a="building" className="absolute inset-0 flex items-center justify-end gap-1.5 text-(--fg)/50">
              <ArrowsClockwiseIcon weight="bold" className="size-3 animate-spin" />
              building
            </span>
            <span data-a="passed" className="absolute inset-0 flex items-center justify-end gap-1.5 text-[#16a34a] dark:text-[#4ade80]" style={{ opacity: 0 }}>
              <CheckCircleIcon weight="fill" className="size-3.5" />
              12 tests passed
            </span>
          </span>
        </div>
      </div>
    </Stage>
  );
}

const UPTIME = 'M0 48C14 46 22 38 34 40S52 30 66 32 86 20 100 24 122 12 136 16 160 6 188 4';
const WAVE = 'M0 30C12 18 20 42 32 30S52 16 64 28 84 40 94 30';
const SLA: Tracks = {
  up: tl({ strokeDashoffset: '1', opacity: 1 }, [0.04, 0.3, { strokeDashoffset: '0' }, E.out], [0.9, 0.05, { opacity: 0 }], [0.96, 0.01, { strokeDashoffset: '1' }], [0.97, 0.03, { opacity: 1 }]),
  upArea: tl({ clipPath: 'inset(0 100% 0 0)', opacity: 1 }, [0.04, 0.3, { clipPath: 'inset(0 0% 0 0)' }, E.out], [0.9, 0.05, { opacity: 0 }], [0.96, 0.01, { clipPath: 'inset(0 100% 0 0)' }], [0.97, 0.03, { opacity: 1 }]),
  wave: tl({ transform: 'translateX(0px)' }, [0, 0.5, { transform: 'translateX(-94px)' }, 'linear'], [0.5, 0, { transform: 'translateX(0px)' }], [0.5, 0.5, { transform: 'translateX(-94px)' }, 'linear']),
  disk: tl({ transform: 'scaleX(0)' }, [0.1, 0.3, { transform: 'scaleX(0.48)' }, E.out], [0.9, 0.06, { transform: 'scaleX(0)' }]),
  spin: tl({ transform: 'rotate(0deg)' }, [0.5, 0.12, { transform: 'rotate(360deg)' }, E.io], [0.99, 0.01, { transform: 'rotate(0deg)' }]),
  ok: tl({ opacity: 0, transform: 'scale(0.4)' }, [0.62, 0.05, { opacity: 1, transform: 'scale(1)' }, E.back], [0.92, 0.04, { opacity: 0, transform: 'scale(0.4)' }]),
  ping: tl({ opacity: 0, transform: 'scale(1)' }, [0.62, 0.01, { opacity: 0.6 }], [0.63, 0.12, { opacity: 0, transform: 'scale(2.2)' }, E.out], [0.8, 0.01, { transform: 'scale(1)' }]),
};

function Tile({ style, label, value, sub, children }: { style: CSSProperties; label: string; value: string; sub: string; children?: ReactNode }) {
  return (
    <div className="tile absolute overflow-hidden rounded-xl p-3" style={style}>
      <p className="text-[10px] text-(--fg)/50">{label}</p>
      <p className="mt-0.5 text-[20px] leading-tight font-semibold tracking-tight">{value}</p>
      <p className="text-[9px] text-(--fg)/40">{sub}</p>
      {children}
    </div>
  );
}

function Sla() {
  return (
    <Stage w={W} h={H} T={T} tracks={SLA}>
      <Tile style={at(24, 20, 212, 140)} label="Uptime" value="99.99%" sub="Last 30 days">
        <svg width="188" height="56" viewBox="0 0 188 56" className="absolute bottom-2 left-3 overflow-visible" aria-hidden>
          <defs>
            <linearGradient id="sla-up" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#22c55e" stopOpacity="0.3" />
              <stop offset="1" stopColor="#22c55e" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path data-a="upArea" d={`${UPTIME}V56H0Z`} fill="url(#sla-up)" />
          <path data-a="up" d={UPTIME} fill="none" stroke="#22c55e" strokeWidth="1.6" strokeLinecap="round" pathLength={1} strokeDasharray="1" />
        </svg>
      </Tile>
      <Tile style={at(244, 20, 212, 140)} label="Response time" value="320 ms" sub="Average">
        <span className="absolute top-3 right-3 flex items-center gap-1 text-[9px] text-(--fg)/45">
          <span className="size-1.5 animate-pulse rounded-full bg-[#e72023]" />
          live
        </span>
        <div className="absolute bottom-2 left-3 h-14 w-[188px] overflow-hidden">
          <svg data-a="wave" width="376" height="56" viewBox="0 0 376 56" fill="none" aria-hidden>
            {[0, 1, 2, 3].map((k) => (
              <Fragment key={k}>
                <path d={`${WAVE}V56H0Z`} transform={`translate(${k * 94} 0)`} fill="#e72023" fillOpacity="0.1" />
                <path d={WAVE} transform={`translate(${k * 94} 0)`} stroke="#e72023" strokeWidth="1.6" strokeLinecap="round" />
              </Fragment>
            ))}
          </svg>
        </div>
      </Tile>
      <Tile style={at(24, 168, 212, 100)} label="Storage" value="48%" sub="Used">
        <span className="absolute inset-x-3 bottom-3.5 h-2 overflow-hidden rounded-full bg-(--fg)/[0.07]">
          <span data-a="disk" className="block h-full w-full origin-left rounded-full bg-linear-to-r from-[#ff6b6f] to-[#e72023]" style={{ transform: 'scaleX(0.48)' }} />
        </span>
      </Tile>
      <Tile style={at(244, 168, 212, 100)} label="Backups" value="Daily" sub="Last backup 02:00">
        <span className="absolute top-1/2 right-4 grid size-9 -translate-y-1/2 place-items-center rounded-xl bg-[#22c55e]/12 text-[#16a34a] dark:text-[#4ade80]">
          <span data-a="ping" className="absolute inset-0 rounded-xl ring-2 ring-[#22c55e]/60" style={{ opacity: 0 }} />
          <span data-a="spin" className="block">
            <ArrowsClockwiseIcon weight="bold" className="size-4" />
          </span>
          <span data-a="ok" className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-[#22c55e] text-white" style={{ opacity: 0 }}>
            <CheckIcon weight="bold" className="size-2.5" />
          </span>
        </span>
      </Tile>
    </Stage>
  );
}

const ART = [Discovery, Design, Dev, Sla];

export function ProcessSection({ lang }: { lang: Lang }) {
  const t = TEXT[lang].process;
  const listRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const headRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const list = listRef.current!;
    const nodes = [...list.querySelectorAll<HTMLElement>('[data-node]')];
    let raf = 0;
    const update = () => {
      raf = 0;
      const fill = fillRef.current;
      const head = headRef.current;
      if (!fill || !head || !list.isConnected) return;
      const r = list.getBoundingClientRect();
      const mid = innerHeight * 0.55;
      const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      fill.style.transform = `scaleY(${p})`;
      head.style.transform = `translateY(${p * r.height}px)`;
      head.style.opacity = String(Math.max(0, Math.min(1, p * 12, (1 - p) * 12)));
      for (const n of nodes) {
        const b = n.getBoundingClientRect();
        n.toggleAttribute('data-on', b.top + b.height / 2 < mid);
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => {
      removeEventListener('scroll', on);
      removeEventListener('resize', on);
      cancelAnimationFrame(raf);
    };
  }, []);

  const LINE = 'absolute top-0 left-[19px] lg:left-1/2';

  return (
    <section id="process" className="mx-auto max-w-7xl scroll-mt-24 overflow-x-clip px-6 py-24">
      <h2 style={{ '--rx': '-48px' } as CSSProperties} className="reveal-x text-4xl font-semibold tracking-tight font-stretch-125% sm:text-5xl">{t.title}</h2>
      <p style={{ '--rx': '-32px', animationRange: 'entry 15% cover 40%' } as CSSProperties} className="reveal-x mt-4 max-w-xl text-lg text-(--fg)/60">{t.desc}</p>

      <ol ref={listRef} className="relative mt-16">
        <span aria-hidden className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000_9%,#000_91%,transparent)]">
          <span aria-hidden className={`${LINE} bottom-0 border-l border-dashed border-(--fg)/15`} />
          <span ref={fillRef} aria-hidden className={`${LINE} bottom-0 w-0.5 -translate-x-1/2 origin-top bg-linear-to-b from-[#e72023]/10 to-[#e72023]`} style={{ transform: 'scaleY(0)' }} />
        </span>
        <span ref={headRef} aria-hidden className={`${LINE} -mt-1.5 -ml-1.5 size-3 rounded-full bg-[#e72023] shadow-[0_0_0_4px_rgb(231_32_35/0.2),0_0_18px_4px_rgb(231_32_35/0.6)]`} style={{ opacity: 0 }} />

        {t.steps.map((s, i) => {
          const Art = ART[i];
          const flip = i % 2 === 1;
          return (
            <li key={s.title} className="relative grid grid-cols-1 items-center gap-8 py-10 pl-14 lg:grid-cols-2 lg:gap-28 lg:py-14 lg:pl-0">
              <span
                data-node
                className="group/node absolute top-10 left-0 z-10 grid size-[38px] place-items-center rounded-full transition-transform duration-500 ease-(--ease-spring) data-on:scale-110 lg:top-1/2 lg:left-1/2 lg:-translate-1/2"
              >
                <span className="absolute -inset-[5px] rounded-full bg-(--fg)/[0.06] transition-colors duration-500 group-data-on/node:bg-[#e72023]/20 group-data-on/node:shadow-[0_0_24px_4px_rgb(231_32_35/0.35)]" />
                <span className="gloss relative grid size-full place-items-center rounded-full text-[15px] text-white ring-2 ring-white/70 saturate-0 transition-[filter] duration-500 group-data-on/node:saturate-100 dark:ring-white/20">
                  {i + 1}
                </span>
              </span>

              <div className={`reveal-x min-w-0 ${flip ? 'lg:order-2' : ''}`} style={{ '--rx': flip ? '48px' : '-48px' } as CSSProperties}>
                <h3 className="text-2xl font-semibold tracking-tight font-stretch-125% sm:text-3xl">
                  <span className="font-normal text-[#e72023]">{String(i + 1).padStart(2, '0')}</span> {s.title}
                </h3>
                <p className="mt-3 max-w-md leading-relaxed text-(--fg)/60">{s.desc}</p>
                <p className="mt-6 text-sm text-(--fg)/45">{t.includes}</p>
                <ul className="mt-3 grid gap-2.5">
                  {s.items.map((it, j) => (
                    <li
                      key={it}
                      className="reveal-x flex items-center gap-2.5 text-[15px]"
                      style={{ '--rx': flip ? '24px' : '-24px', animationRange: `entry ${20 + j * 8}% cover ${38 + j * 4}%` } as CSSProperties}
                    >
                      <span className="gloss grid size-5 shrink-0 place-items-center rounded-full">
                        <CheckIcon weight="bold" className="size-[11px] text-white" />
                      </span>
                      {it}
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`reveal-x min-w-0 ${flip ? 'lg:order-1' : ''}`} style={{ '--rx': flip ? '-64px' : '64px' } as CSSProperties}>
                <div className="rounded-[28px] bg-(--island) p-[6px] [box-shadow:var(--card-shadow)]">
                  <div aria-hidden className="panel-tint relative flex h-72 items-center justify-center overflow-hidden rounded-[22px] text-(--fg)">
                    <Art />
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
