import {
  ArrowRightIcon,
  ChatCircleDotsIcon,
  CheckIcon,
  CircleNotchIcon,
  ClockIcon,
  FileTextIcon,
  FolderIcon,
  GitBranchIcon,
  KeyIcon,
  LockSimpleIcon,
  ShieldCheckIcon,
  UserIcon,
} from '@phosphor-icons/react';
import type { CSSProperties, ReactNode } from 'react';
import { TEXT, type Lang } from '../i18n';
import { ACCENT } from '../ui';
import { BAR, E, Stage, at, bob, bump, tl, type Tracks } from './ServicesSection';

type Mock = (typeof TEXT)['vi']['commit']['mock'];
type Key = keyof (typeof TEXT)['vi']['commit']['items'];

const pop = (t: number, end = 0.92) => tl({ opacity: 0, transform: 'scale(0.4)' }, [t, 0.05, { opacity: 1, transform: 'scale(1)' }, E.back], [end, 0.04, { opacity: 0, transform: 'scale(0.4)' }]);
const fade = (t: number, end = 0.92) => tl({ opacity: 0 }, [t, 0.04, { opacity: 1 }], [end, 0.04, { opacity: 0 }]);

function Pill({ a, style, children }: { a?: string; style: CSSProperties; children: ReactNode }) {
  return (
    <span data-a={a} className="tile absolute z-10 flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap" style={style}>
      {children}
    </span>
  );
}

const Tick = () => (
  <span className="gloss grid size-4 place-items-center rounded-full">
    <CheckIcon weight="bold" className="size-2.5 text-white" />
  </span>
);

const FILES = [
  { icon: FolderIcon, name: 'src/' },
  { icon: FolderIcon, name: 'docs/' },
  { icon: KeyIcon, name: '.env.example' },
  { icon: FileTextIcon, name: 'README.md' },
];
const SOURCE: Tracks = {
  card: bob(4, 1),
  bar: tl({ transform: 'scaleX(0)' }, [0.06, 0.34, { transform: 'scaleX(1)' }, 'cubic-bezier(0.4,0,0.2,1)'], [0.93, 0.03, { transform: 'scaleX(0)' }]),
  ...Object.fromEntries(FILES.map((_, i) => [`f${i}`, pop(0.12 + i * 0.08)])),
  own0: tl({ opacity: 1, transform: 'translateY(0px)' }, [0.46, 0.05, { opacity: 0, transform: 'translateY(-8px)' }], [0.94, 0.04, { opacity: 1, transform: 'translateY(0px)' }]),
  own1: tl({ opacity: 0, transform: 'translateY(8px)' }, [0.47, 0.05, { opacity: 1, transform: 'translateY(0px)' }, E.out], [0.92, 0.04, { opacity: 0, transform: 'translateY(8px)' }]),
  done: pop(0.52),
  ring: tl({ opacity: 0, transform: 'scale(1)' }, [0.52, 0.01, { opacity: 0.7 }], [0.53, 0.14, { opacity: 0, transform: 'scale(1.8)' }, E.out], [0.7, 0.01, { transform: 'scale(1)' }]),
  p0: bob(5, 2),
  p1: bob(-5, 2),
};

function Source({ m }: { m: Mock }) {
  return (
    <Stage w={520} T={8000} tracks={SOURCE}>
      <div data-a="card" className="tile absolute overflow-hidden rounded-2xl" style={at(120, 36, 280, 188)}>
        <div className="flex h-9 items-center gap-2 border-b border-(--tile-ring) px-3 text-[11px]">
          <GitBranchIcon weight="bold" className="size-3.5 text-(--fg)/50" />
          <span className="font-semibold">your-company / app</span>
          <LockSimpleIcon weight="fill" className="ml-auto size-3 text-(--fg)/40" />
        </div>
        <div className="px-3 pt-2">
          {FILES.map((f, i) => (
            <div key={f.name} className="flex h-6 items-center gap-2 text-[11px]">
              <f.icon weight="duotone" className="size-3.5 text-(--fg)/45" />
              <span className="font-mono text-(--fg)/70">{f.name}</span>
              <span data-a={`f${i}`} className="ml-auto" style={{ opacity: 0 }}>
                <Tick />
              </span>
            </div>
          ))}
        </div>
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2.5">
          <span className="text-[10px] text-(--fg)/50">{m.owner}</span>
          <span className="relative h-5 flex-1">
            <span data-a="own0" className="absolute inset-0 flex items-center gap-1.5 text-[11px] font-semibold">
              <img src="/icon-512.png" alt="" width={16} height={16} className="size-4 rounded" />
              DEFEAT
            </span>
            <span data-a="own1" className="absolute inset-0 flex items-center gap-1.5 text-[11px] font-semibold text-[#e72023]" style={{ opacity: 0 }}>
              <span className="gloss grid size-4 place-items-center rounded-full">
                <UserIcon weight="fill" className="size-2.5 text-white" />
              </span>
              {m.you}
            </span>
          </span>
        </div>
        <span className="absolute inset-x-0 bottom-0 h-0.5 bg-(--fg)/[0.06]">
          <span data-a="bar" className="block h-full origin-left bg-[#e72023]" style={{ transform: 'scaleX(0)' }} />
        </span>
      </div>
      <span className="absolute z-20" style={{ left: 344, top: 18 }}>
        <span data-a="ring" className="absolute inset-0 rounded-full ring-2 ring-[#e72023]/60" style={{ opacity: 0 }} />
        <span data-a="done" className="gloss flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap text-white" style={{ opacity: 0 }}>
          <CheckIcon weight="bold" className="size-3" />
          {m.done}
        </span>
      </span>
      <Pill a="p0" style={{ left: 22, top: 70 }}>
        <Tick /> Source code
      </Pill>
      <Pill a="p1" style={{ left: 40, top: 158 }}>
        <Tick /> Admin access
      </Pill>
      <Pill a="p0" style={{ left: 418, top: 132 }}>
        <Tick /> Docs
      </Pill>
    </Stage>
  );
}

const QUOTE: Tracks = {
  flap: tl({ transform: 'rotateX(0deg)' }, [0.08, 0.1, { transform: 'rotateX(180deg)' }, E.io], [0.86, 0.08, { transform: 'rotateX(0deg)' }]),
  letter: tl({ transform: 'translateY(56px)' }, [0.18, 0.14, { transform: 'translateY(0px)' }, E.out], [0.8, 0.08, { transform: 'translateY(56px)' }]),
  price: tl({ transform: 'scaleX(0)' }, [0.3, 0.1, { transform: 'scaleX(1)' }, E.out], [0.8, 0.05, { transform: 'scaleX(0)' }]),
  check: pop(0.42, 0.84),
  p0: bob(5, 2),
  p1: bob(-5, 2),
  p2: bob(4, 3),
};

function Quote({ m }: { m: Mock }) {
  return (
    <Stage w={340} T={8000} tracks={QUOTE}>
      <div className="absolute" style={{ ...at(80, 70, 180, 150), perspective: 600 }}>
        <div data-a="letter" className="tile absolute rounded-lg p-3" style={at(12, -36, 156, 120)}>
          <span className="block h-1.5 w-12 rounded-full bg-(--fg)/60" />
          <span className={`mt-2 block h-1 w-full ${BAR}`} />
          <span className={`mt-1 block h-1 w-4/5 ${BAR}`} />
          <span className="mt-3 flex items-center justify-between text-[9px] text-(--fg)/50">
            {m.quote}
            <span data-a="price" className="block h-2 w-14 origin-left rounded-full bg-[#e72023]/80" style={{ transform: 'scaleX(0)' }} />
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[110px] rounded-xl bg-linear-to-b from-(--tile-a) to-(--tile-b) shadow-[0_0_0_1px_var(--tile-ring),0_18px_30px_-14px_rgb(0_0_0/0.35)] [clip-path:polygon(0_0,50%_55%,100%_0,100%_100%,0_100%)]" />
        <div data-a="flap" className="absolute inset-x-0 top-[40px] h-[62px] origin-top" style={{ transformStyle: 'preserve-3d' }}>
          <div className="size-full bg-linear-to-b from-(--tile-b) to-(--tile-a) shadow-[0_0_0_1px_var(--tile-ring)] [clip-path:polygon(0_0,100%_0,50%_100%)] [backface-visibility:hidden]" />
        </div>
        <span data-a="check" className="gloss absolute grid size-12 place-items-center rounded-2xl text-white" style={{ left: 66, top: 74, opacity: 0 }}>
          <CheckIcon weight="bold" className="size-6" />
        </span>
      </div>
      <Pill a="p0" style={{ left: 128, top: 18 }}>
        <ClockIcon weight="fill" className="size-3.5 text-[#e72023]" />
        {m.days}
      </Pill>
      <Pill a="p1" style={{ left: 14, top: 104 }}>
        <Tick /> {m.free}
      </Pill>
      <Pill a="p2" style={{ left: 236, top: 150 }}>
        <Tick /> {m.quote}
      </Pill>
    </Stage>
  );
}

const DAYS = [0.55, 0.8, 0.4, 0.95, 0.7];
const AGILE: Tracks = {
  board: bob(3, 1),
  ...Object.fromEntries(DAYS.map((_, i) => [`d${i}`, tl({ transform: 'scaleY(0)' }, [0.08 + i * 0.08, 0.08, { transform: 'scaleY(1)' }, E.back], [0.9, 0.05, { transform: 'scaleY(0)' }])])),
  line: tl({ strokeDashoffset: '1', opacity: 1 }, [0.1, 0.45, { strokeDashoffset: '0' }, E.io], [0.9, 0.05, { opacity: 0 }], [0.96, 0.01, { strokeDashoffset: '1' }], [0.97, 0.03, { opacity: 1 }]),
  demo: pop(0.58),
  sp: tl({ transform: 'translateY(0px)' }, [0.62, 0.04, { transform: 'translateY(-100%)' }, E.out], [0.94, 0.04, { transform: 'translateY(0px)' }]),
};

function Agile({ m }: { m: Mock }) {
  return (
    <Stage w={340} T={8000} tracks={AGILE}>
      <div data-a="board" className="tile absolute rounded-2xl p-4" style={at(50, 40, 240, 180)}>
        <div className="flex items-center justify-between text-[11px]">
          <span className="flex h-4 items-center gap-1 overflow-hidden font-semibold">
            {m.sprint}
            <span className="relative inline-block h-4 overflow-hidden">
              <span data-a="sp" className="flex flex-col leading-4">
                <span>3</span>
                <span className="text-[#e72023]">4</span>
              </span>
            </span>
          </span>
          <span className="text-(--fg)/45">Mon – Fri</span>
        </div>
        <div className="relative mt-3 h-[104px]">
          <svg viewBox="0 0 208 104" className="absolute inset-0 overflow-visible" aria-hidden>
            <path data-a="line" d="M4 88C40 84 56 60 88 58S140 30 204 10" fill="none" stroke="#e72023" strokeWidth="1.8" strokeLinecap="round" pathLength={1} strokeDasharray="1" />
          </svg>
          <div className="absolute inset-x-2 bottom-0 flex h-full items-end justify-between">
            {DAYS.map((h, i) => (
              <span key={i} data-a={`d${i}`} className="w-7 origin-bottom rounded-t-md bg-(--fg)/[0.09]" style={{ height: `${h * 100}%`, transform: 'scaleY(0)' }} />
            ))}
          </div>
        </div>
      </div>
      <span data-a="demo" className="gloss absolute z-10 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white" style={{ left: 232, top: 26, opacity: 0 }}>
        <CheckIcon weight="bold" className="size-3" />
        {m.demo}
      </span>
    </Stage>
  );
}

const STEPS = ['Server', 'Domain & SSL', 'Database', 'Training'];
const SETUP: Tracks = {
  list: bob(3, 1),
  ...Object.fromEntries(
    STEPS.flatMap((_, i) => {
      const t = 0.08 + i * 0.16;
      return [
        [`s${i}`, tl({ opacity: 0 }, [t, 0.02, { opacity: 1 }], [t + 0.14, 0.02, { opacity: 0 }])],
        [`k${i}`, pop(t + 0.15)],
        [`r${i}`, tl({ opacity: 0.45 }, [t, 0.03, { opacity: 1 }], [0.92, 0.04, { opacity: 0.45 }])],
      ];
    }),
  ),
};

function Setup() {
  return (
    <Stage w={340} T={8000} tracks={SETUP}>
      <div data-a="list" className="tile absolute rounded-2xl p-3" style={at(60, 44, 220, 172)}>
        {STEPS.map((s, i) => (
          <div key={s} data-a={`r${i}`} className="flex h-10 items-center gap-3 border-b border-(--tile-ring) px-1 text-[12px] font-medium last:border-0" style={{ opacity: 0.45 }}>
            <span className="relative grid size-5 place-items-center">
              <span data-a={`s${i}`} className="absolute" style={{ opacity: 0 }}>
                <CircleNotchIcon weight="bold" className="size-4 animate-spin text-[#e72023]" />
              </span>
              <span data-a={`k${i}`} className="absolute" style={{ opacity: 0 }}>
                <Tick />
              </span>
              <span className="size-1.5 rounded-full bg-(--fg)/20" />
            </span>
            {s}
          </div>
        ))}
      </div>
    </Stage>
  );
}

const SUPPORT: Tracks = {
  tile: bob(5, 2),
  ring0: tl({ opacity: 0, transform: 'scale(1)' }, [0.1, 0.01, { opacity: 0.6 }], [0.11, 0.25, { opacity: 0, transform: 'scale(1.9)' }, E.out], [0.4, 0.01, { transform: 'scale(1)' }]),
  ring1: tl({ opacity: 0, transform: 'scale(1)' }, [0.55, 0.01, { opacity: 0.6 }], [0.56, 0.25, { opacity: 0, transform: 'scale(1.9)' }, E.out], [0.85, 0.01, { transform: 'scale(1)' }]),
  icon: bump(0.1, 1.08),
  chat: pop(0.3, 0.6),
  fixed: pop(0.62, 0.9),
};

function Support({ m }: { m: Mock }) {
  return (
    <Stage w={340} T={8000} tracks={SUPPORT}>
      <svg width="340" height="256" className="absolute inset-0 text-(--fg)" fill="none" aria-hidden>
        <path d="M0 128H110M230 128H340" stroke="currentColor" strokeOpacity="0.12" />
        <path d="M0 128H110M230 128H340" stroke="#e72023" strokeOpacity="0.5" strokeWidth="1.25" strokeDasharray="2 8" className="animate-flow" />
      </svg>
      <div data-a="tile" className="absolute" style={at(110, 68, 120, 120)}>
        <span data-a="ring0" className="absolute inset-0 rounded-[28px] ring-2 ring-[#e72023]/50" style={{ opacity: 0 }} />
        <span data-a="ring1" className="absolute inset-0 rounded-[28px] ring-2 ring-[#e72023]/50" style={{ opacity: 0 }} />
        <div className="tile grid size-full place-items-center rounded-[28px]">
          <span data-a="icon" className="gloss grid size-16 place-items-center rounded-2xl text-white">
            <ShieldCheckIcon weight="fill" className="size-9" />
          </span>
        </div>
      </div>
      <Pill a="chat" style={{ left: 196, top: 40, opacity: 0 }}>
        <ChatCircleDotsIcon weight="fill" className="size-3.5 text-[#e72023]" />
        {m.support}
      </Pill>
      <Pill a="fixed" style={{ left: 36, top: 190, opacity: 0 }}>
        <Tick /> {m.fixed}
      </Pill>
    </Stage>
  );
}

const CARDS: { key: Key; span: string; art: (p: { m: Mock }) => ReactNode }[] = [
  { key: 'source', span: 'lg:col-span-4', art: Source },
  { key: 'quote', span: 'lg:col-span-2', art: Quote },
  { key: 'agile', span: 'lg:col-span-2', art: Agile },
  { key: 'setup', span: 'lg:col-span-2', art: Setup },
  { key: 'support', span: 'lg:col-span-2', art: Support },
];

export function CommitSection({ lang }: { lang: Lang }) {
  const t = TEXT[lang].commit;
  const RX = (x: string, r = 'entry 5% cover 30%') => ({ '--rx': x, animationRange: r }) as CSSProperties;
  return (
    <section id="commit" className="mx-auto max-w-7xl scroll-mt-24 overflow-x-clip px-6 py-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="reveal-x max-w-2xl text-4xl font-semibold tracking-tight text-balance font-stretch-125% sm:text-5xl" style={RX('-48px')}>
            {t.title}
          </h2>
          <p className="reveal-x mt-4 max-w-xl text-lg text-(--fg)/60" style={RX('-32px', 'entry 15% cover 40%')}>
            {t.desc}
          </p>
        </div>
        <a href="/contact" className={`reveal-x group inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:brightness-110 ${ACCENT}`} style={RX('32px')}>
          {TEXT[lang].hero.primary}
          <ArrowRightIcon weight="bold" className="size-4 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>
      <ul className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
        {CARDS.map(({ key, span, art: Art }, i) => (
          <li key={key} className={`reveal-x min-w-0 ${span}`} style={RX(i % 2 ? '48px' : '-48px', `entry ${(i % 3) * 6}% cover ${32 + (i % 3) * 5}%`)}>
            <div className="flex h-full flex-col rounded-[26px] bg-(--island) p-2 [box-shadow:var(--card-shadow)]">
              <div aria-hidden className="panel-tint relative flex h-64 items-center justify-center overflow-hidden rounded-[20px] text-(--fg)">
                <Art m={t.mock} />
              </div>
              <div className="px-4 pt-5 pb-4">
                <h3 className="text-[17px] font-semibold tracking-tight">{t.items[key][0]}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-(--fg)/55">{t.items[key][1]}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
