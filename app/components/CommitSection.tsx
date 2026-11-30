import {
  ArrowRightIcon,
  CalendarCheckIcon,
  ChartBarIcon,
  ChatCircleDotsIcon,
  ChatCircleTextIcon,
  CheckIcon,
  ClockIcon,
  CodeIcon,
  FileTextIcon,
  FolderIcon,
  GearSixIcon,
  GitBranchIcon,
  HouseSimpleIcon,
  KanbanIcon,
  KeyIcon,
  LockSimpleIcon,
  PresentationChartIcon,
  ShieldCheckIcon,
  UserIcon,
  UsersIcon,
} from "@phosphor-icons/react";
import type { CSSProperties, ReactNode } from "react";
import { TEXT, type Lang } from "../i18n";
import { ACCENT } from "../ui";
import {
  BAR,
  E,
  Stage,
  at,
  bob,
  bump,
  tl,
  type Step,
  type Tracks,
} from "./ServicesSection";

type Mock = (typeof TEXT)["vi"]["commit"]["mock"];
type Key = keyof (typeof TEXT)["vi"]["commit"]["items"];

const SH = 288;
const pop = (t: number, end = 0.92) =>
  tl(
    { opacity: 0, transform: "scale(0.4)" },
    [t, 0.05, { opacity: 1, transform: "scale(1)" }, E.back],
    [end, 0.04, { opacity: 0, transform: "scale(0.4)" }],
  );
const glossTile =
  "gloss relative grid place-items-center overflow-hidden text-white before:absolute before:inset-x-[12%] before:top-[6%] before:h-[42%] before:rounded-[inherit] before:bg-linear-to-b before:from-white/55 before:to-transparent";

function Pill({
  a,
  style,
  children,
}: {
  a?: string;
  style: CSSProperties;
  children: ReactNode;
}) {
  return (
    <span
      data-a={a}
      className="tile absolute z-10 flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap"
      style={style}
    >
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
  { icon: FolderIcon, name: "src/" },
  { icon: FolderIcon, name: "docs/" },
  { icon: KeyIcon, name: ".env.example" },
  { icon: FileTextIcon, name: "README.md" },
];
const CODE_LINES: [string, number][] = [
  ["bg-[#e879f9]/80", 38],
  ["bg-[#60a5fa]/80", 62],
  ["bg-white/30", 48],
  ["bg-[#fb923c]/80", 70],
  ["bg-white/30", 34],
  ["bg-[#e879f9]/80", 52],
  ["bg-[#60a5fa]/80", 44],
];
const SOURCE: Tracks = {
  l: bob(5, 2),
  r: bob(-5, 2),
  c: bob(3, 1),
  bar: tl(
    { transform: "scaleX(0)" },
    [0.06, 0.34, { transform: "scaleX(1)" }, "cubic-bezier(0.4,0,0.2,1)"],
    [0.93, 0.03, { transform: "scaleX(0)" }],
  ),
  ...Object.fromEntries(FILES.map((_, i) => [`f${i}`, pop(0.12 + i * 0.08)])),
  ...Object.fromEntries(
    CODE_LINES.map((_, i) => [
      `cl${i}`,
      tl(
        { transform: "scaleX(0)" },
        [0.04 + i * 0.04, 0.05, { transform: "scaleX(1)" }, E.out],
        [0.93, 0.03, { transform: "scaleX(0)" }],
      ),
    ]),
  ),
  own0: tl(
    { opacity: 1, transform: "translateY(0px)" },
    [0.46, 0.05, { opacity: 0, transform: "translateY(-8px)" }],
    [0.94, 0.04, { opacity: 1, transform: "translateY(0px)" }],
  ),
  own1: tl(
    { opacity: 0, transform: "translateY(8px)" },
    [0.47, 0.05, { opacity: 1, transform: "translateY(0px)" }, E.out],
    [0.92, 0.04, { opacity: 0, transform: "translateY(8px)" }],
  ),
  done: pop(0.52),
};

function SideCard({
  a,
  x,
  rot,
  head,
  title,
  sub,
  dot,
  children,
}: {
  a: string;
  x: number;
  rot: number;
  head: string;
  title: string;
  sub: string;
  dot: number;
  children: ReactNode;
}) {
  return (
    <div
      className="absolute"
      style={{ ...at(x, 70, 164, 184), rotate: `${rot}deg` }}
    >
      <div data-a={a} className="tile size-full overflow-hidden rounded-2xl">
        <div className={`h-[96px] p-3 ${head}`}>{children}</div>
        <div className="p-3">
          <p className="text-[12px] font-semibold">{title}</p>
          <p className="text-[9px] text-(--fg)/50">{sub}</p>
          <span className="mt-2 flex gap-1">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`size-1.5 rounded-full ${i === dot ? "bg-[#e72023]" : "bg-(--fg)/20"}`}
              />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

function Source({ m }: { m: Mock }) {
  return (
    <Stage w={620} h={SH} T={8000} tracks={SOURCE}>
      <SideCard
        a="l"
        x={36}
        rot={-8}
        head="bg-linear-to-br from-[#2a1015] to-[#0d0b0c]"
        title={m.code}
        sub="TypeScript · React"
        dot={0}
      >
        {CODE_LINES.map(([c, w], i) => (
          <span
            key={i}
            data-a={`cl${i}`}
            className={`mb-1.5 block h-1.5 origin-left rounded-full ${c}`}
            style={{ width: `${w}%`, marginLeft: i % 3 === 2 ? 10 : 0 }}
          />
        ))}
      </SideCard>
      <SideCard
        a="r"
        x={420}
        rot={8}
        head="bg-linear-to-br from-[#ffd9da] to-[#ff8a8d] dark:from-[#4a1a20] dark:to-[#2a0f13]"
        title={m.docs}
        sub="README · API · Deploy"
        dot={1}
      >
        <span className="block h-2 w-16 rounded-full bg-white/90 dark:bg-white/70" />
        <span className="mt-2 block h-1 w-full rounded-full bg-white/60 dark:bg-white/25" />
        <span className="mt-1 block h-1 w-4/5 rounded-full bg-white/60 dark:bg-white/25" />
        <span className="mt-1 block h-1 w-11/12 rounded-full bg-white/60 dark:bg-white/25" />
        <span className="mt-3 block h-6 w-full rounded-md bg-white/70 dark:bg-white/15" />
      </SideCard>
      <div
        data-a="c"
        className="tile absolute z-10 overflow-hidden rounded-2xl"
        style={at(208, 46, 204, 214)}
      >
        <div className="flex h-10 items-center gap-2 border-b border-(--tile-ring) px-3.5 pt-1 text-[11px]">
          <GitBranchIcon weight="bold" className="size-3.5 text-(--fg)/50" />
          <span className="truncate font-semibold">your-company/app</span>
          <LockSimpleIcon
            weight="fill"
            className="ml-auto size-3 shrink-0 text-(--fg)/40"
          />
        </div>
        <div className="px-3.5 pt-2">
          {FILES.map((f, i) => (
            <div
              key={f.name}
              className="flex h-[26px] items-center gap-2 text-[11px]"
            >
              <f.icon
                weight="duotone"
                className="size-3.5 shrink-0 text-(--fg)/45"
              />
              <span className="font-mono text-(--fg)/70">{f.name}</span>
              <span data-a={`f${i}`} className="ml-auto" style={{ opacity: 0 }}>
                <Tick />
              </span>
            </div>
          ))}
        </div>
        <div className="absolute inset-x-3 bottom-3.5 flex h-9 items-center gap-2 rounded-xl bg-(--fg)/[0.04] px-2.5">
          <span className="text-[10px] text-(--fg)/50">{m.owner}</span>
          <span className="relative h-5 flex-1">
            <span
              data-a="own0"
              className="absolute inset-0 flex items-center justify-end gap-1.5 text-[11px] font-semibold"
            >
              <img
                src="/icon-512.png"
                alt=""
                width={16}
                height={16}
                className="size-4 rounded"
              />
              DEFEAT
            </span>
            <span
              data-a="own1"
              className="absolute inset-0 flex items-center justify-end gap-1.5 text-[11px] font-semibold text-[#e72023]"
              style={{ opacity: 0 }}
            >
              <span className="gloss grid size-4 place-items-center rounded-full">
                <UserIcon weight="fill" className="size-2.5 text-white" />
              </span>
              {m.you}
            </span>
          </span>
        </div>
        <span className="absolute inset-x-0 bottom-0 h-0.5 bg-(--fg)/[0.06]">
          <span
            data-a="bar"
            className="block h-full origin-left bg-[#e72023]"
            style={{ transform: "scaleX(0)" }}
          />
        </span>
      </div>
      <div
        className="absolute inset-x-0 z-20 flex justify-center"
        style={{ top: 30 }}
      >
        <span
          data-a="done"
          className="tile flex items-center gap-1.5 rounded-full py-1 pr-3 pl-1 text-[11px] font-semibold whitespace-nowrap"
          style={{ opacity: 0 }}
        >
          <span className="rounded-full bg-[#e72023]/12 px-1.5 py-0.5 text-[#e72023]">
            100%
          </span>
          {m.done}
        </span>
      </div>
    </Stage>
  );
}

const QUOTE: Tracks = {
  env: bob(4, 1),
  flap: tl(
    { transform: "rotateX(0deg)" },
    [0.06, 0.1, { transform: "rotateX(180deg)" }, E.io],
    [0.86, 0.08, { transform: "rotateX(0deg)" }],
  ),
  letter: tl(
    { transform: "translateY(76px)" },
    [0.16, 0.14, { transform: "translateY(0px)" }, E.out],
    [0.8, 0.08, { transform: "translateY(76px)" }],
  ),
  price: tl(
    { transform: "scaleX(0)" },
    [0.28, 0.1, { transform: "scaleX(1)" }, E.out],
    [0.8, 0.05, { transform: "scaleX(0)" }],
  ),
  check: tl(
    { transform: "scale(0.5)", opacity: 0 },
    [0.38, 0.07, { transform: "scale(1)", opacity: 1 }, E.back],
    [0.86, 0.05, { transform: "scale(0.5)", opacity: 0 }],
  ),
  p0: pop(0.42, 0.9),
  p1: pop(0.48, 0.9),
  p2: pop(0.54, 0.9),
};

function Quote({ m }: { m: Mock }) {
  const V = "[clip-path:polygon(0_0,50%_48%,100%_0,100%_100%,0_100%)]";
  return (
    <Stage w={340} h={SH} T={8000} tracks={QUOTE}>
      <div
        data-a="env"
        className="absolute"
        style={{ ...at(70, 64, 200, 200), perspective: 700 }}
      >
        <div className="absolute inset-x-0 bottom-0 h-[124px] rounded-2xl bg-(--tile-b) shadow-[0_0_0_1px_var(--tile-ring)]" />
        <div
          data-a="letter"
          className="tile absolute rounded-xl px-3 py-3"
          style={at(14, 6, 172, 118)}
        >
          <span className="flex items-center justify-between">
            <span className="block h-2 w-14 rounded-full bg-(--fg)/60" />
            <img
              src="/icon-512.png"
              alt=""
              width={14}
              height={14}
              className="size-3.5"
            />
          </span>
          <span className={`mt-3 block h-1 w-full ${BAR}`} />
          <span className={`mt-1.5 block h-1 w-4/5 ${BAR}`} />
          <span className="mt-3 flex items-center justify-between text-[9px] font-medium text-(--fg)/50">
            {m.quote}
            <span
              data-a="price"
              className="block h-2.5 w-16 origin-left rounded-full bg-[#e72023]/85"
              style={{ transform: "scaleX(0)" }}
            />
          </span>
        </div>
        <div
          className={`absolute inset-x-0 bottom-0 h-[124px] rounded-2xl bg-linear-to-b from-(--tile-a) to-(--tile-b) shadow-[0_0_0_1px_var(--tile-ring),0_24px_40px_-18px_rgb(0_0_0/0.35)] ${V}`}
        />
        <div
          className={`absolute inset-x-0 bottom-0 h-[124px] rounded-2xl bg-linear-to-br from-white/50 via-transparent to-transparent dark:from-white/[0.06] ${V}`}
        />
        <div
          data-a="flap"
          className="absolute inset-x-0 top-[76px] h-[64px] origin-top"
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="size-full bg-linear-to-b from-(--tile-b) to-(--tile-a) shadow-[0_0_0_1px_var(--tile-ring)] [clip-path:polygon(0_0,100%_0,50%_100%)] [backface-visibility:hidden]" />
        </div>
        <span
          data-a="check"
          className={`${glossTile} absolute size-[54px] rounded-[18px]`}
          style={{ left: 73, top: 130, opacity: 0 }}
        >
          <CheckIcon weight="bold" className="relative size-7" />
        </span>
      </div>
      <Pill a="p0" style={{ left: 18, top: 34, opacity: 0 }}>
        <ClockIcon weight="fill" className="size-3.5 text-[#e72023]" />
        {m.days}
      </Pill>
      <Pill a="p1" style={{ left: 8, top: 226, opacity: 0 }}>
        <Tick /> {m.free}
      </Pill>
      <Pill a="p2" style={{ right: 6, top: 168, opacity: 0 }}>
        <Tick /> {m.detail}
      </Pill>
    </Stage>
  );
}

const NODES = [
  { icon: CalendarCheckIcon, x: 26, y: 40, k: "plan" as const },
  { icon: CodeIcon, x: 26, y: 168, k: "code" as const },
  { icon: PresentationChartIcon, x: 270, y: 40, k: "demo" as const },
  { icon: ChatCircleTextIcon, x: 270, y: 168, k: "review" as const },
];
const HUB_PATHS = NODES.map(({ x, y }) => {
  const sx = x + 22;
  const sy = y + 22;
  const ex = x < 170 ? 122 : 218;
  return `M${sx} ${sy}C${(sx + ex) / 2} ${sy} ${(sx + ex) / 2} 128 ${ex} 128`;
});
const hubPacket = (t: number) =>
  tl(
    { offsetDistance: "0%", opacity: 0 },
    [t, 0.01, { opacity: 1 }],
    [t + 0.01, 0.12, { offsetDistance: "100%" }],
    [t + 0.13, 0.02, { opacity: 0 }],
    [0.99, 0.01, { offsetDistance: "0%" }],
  );
const AGILE: Tracks = {
  ...Object.fromEntries(
    NODES.flatMap((_, i) => [
      [`pk${i}`, hubPacket(0.04 + i * 0.2)],
      [`n${i}`, bump(0.02 + i * 0.2, 1.15)],
    ]),
  ),
  hub: tl(
    { transform: "scale(1)" },
    ...[0, 1, 2, 3].map((i): Step => [
      0.17 + i * 0.2,
      0.06,
      { transform: i % 2 ? "scale(1)" : "scale(1.06)" },
      E.out,
    ]),
    [0.95, 0.04, { transform: "scale(1)" }],
  ),
  sp: tl(
    { transform: "translateY(0px)" },
    [0.8, 0.05, { transform: "translateY(-50%)" }, E.out],
    [0.95, 0.04, { transform: "translateY(0px)" }],
  ),
};

function Agile({ m }: { m: Mock }) {
  const label = { plan: m.plan, code: m.code, demo: m.demo, review: m.review };
  return (
    <Stage w={340} h={SH} T={8000} tracks={AGILE}>
      <div className="absolute inset-0" style={{ top: 16 }}>
        <svg
          width="340"
          height="256"
          className="absolute inset-0 text-(--fg)"
          fill="none"
          aria-hidden
        >
          {HUB_PATHS.map((d) => (
            <g key={d}>
              <path
                d={d}
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1.5"
              />
              <path
                d={d}
                stroke="#e72023"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeDasharray="2 7"
                strokeLinecap="round"
                className="animate-flow"
              />
            </g>
          ))}
        </svg>
        {HUB_PATHS.map((d, i) => (
          <span
            key={d}
            data-a={`pk${i}`}
            className="absolute top-0 left-0 z-10 size-2.5 rounded-full bg-[#e72023] shadow-[0_0_10px_2px_rgb(231_32_35/0.7)]"
            style={{
              offsetPath: `path("${d}")`,
              offsetRotate: "0deg",
              offsetAnchor: "50% 50%",
              opacity: 0,
            }}
          />
        ))}
        {NODES.map((n, i) => (
          <span
            key={n.k}
            className="absolute flex flex-col items-center gap-1"
            style={at(n.x - 8, n.y, 60)}
          >
            <span
              data-a={`n${i}`}
              className="tile grid size-11 place-items-center rounded-xl"
            >
              <n.icon weight="duotone" className="size-5 text-[#e72023]" />
            </span>
            <span className="text-[9px] font-semibold whitespace-nowrap text-(--fg)/60">
              {label[n.k]}
            </span>
          </span>
        ))}
        <div
          data-a="hub"
          className="tile absolute z-10 grid place-items-center rounded-[26px]"
          style={at(122, 80, 96, 96)}
        >
          <span className={`${glossTile} size-14 rounded-2xl`}>
            <KanbanIcon weight="fill" className="relative size-7" />
          </span>
        </div>
        <span
          className="tile absolute z-10 flex h-7 items-center gap-1 overflow-hidden rounded-full px-3 text-[11px] font-semibold"
          style={{ left: 127, top: 190 }}
        >
          {m.sprint}
          <span className="relative inline-block h-4 overflow-hidden">
            <span data-a="sp" className="flex flex-col leading-4">
              <span>3</span>
              <span className="text-[#e72023]">4</span>
            </span>
          </span>
        </span>
      </div>
    </Stage>
  );
}

const RING = [
  { x: 36, y: 98, w: 40, h: 26 },
  { x: 198, y: 74, w: 108, h: 54 },
  { x: 90, y: 132, w: 216, h: 66 },
];
const TIPS = [
  { x: 84, y: 100 },
  { x: 150, y: 134 },
  { x: 112, y: 206 },
];
const box = (r: (typeof RING)[number]) => ({
  left: `${r.x}px`,
  top: `${r.y}px`,
  width: `${r.w}px`,
  height: `${r.h}px`,
});
const SETUP: Tracks = {
  win: bob(3, 1),
  ring: tl(
    { ...box(RING[0]), opacity: 0 },
    [0.04, 0.04, { opacity: 1 }],
    [0.32, 0.06, box(RING[1]), E.io],
    [0.62, 0.06, box(RING[2]), E.io],
    [0.9, 0.04, { opacity: 0 }],
    [0.96, 0.01, box(RING[0])],
  ),
  ...Object.fromEntries(
    TIPS.map((_, i) => [
      `tip${i}`,
      tl(
        { opacity: 0, transform: "translateY(6px)" },
        [
          0.08 + i * 0.3,
          0.05,
          { opacity: 1, transform: "translateY(0px)" },
          E.out,
        ],
        [0.3 + i * 0.3, 0.04, { opacity: 0, transform: "translateY(6px)" }],
      ),
    ]),
  ),
  nav: tl(
    { transform: "translateY(0px)" },
    [0.14, 0.05, { transform: "translateY(24px)" }, E.out],
    [0.92, 0.05, { transform: "translateY(0px)" }],
  ),
  line: tl(
    { strokeDashoffset: "1" },
    [0.66, 0.2, { strokeDashoffset: "0" }, E.out],
    [0.92, 0.04, { strokeDashoffset: "1" }],
  ),
  k0: tl(
    { transform: "scaleX(0.35)" },
    [0.4, 0.12, { transform: "scaleX(1)" }, E.out],
    [0.92, 0.04, { transform: "scaleX(0.35)" }],
  ),
  done: pop(0.9, 0.99),
};

const NAV = [HouseSimpleIcon, ChartBarIcon, UsersIcon, GearSixIcon];

function Setup({ m }: { m: Mock }) {
  return (
    <Stage w={340} h={SH} T={9000} tracks={SETUP}>
      <div data-a="win" className="absolute inset-0">
        <div
          className="tile absolute overflow-hidden rounded-2xl"
          style={at(28, 34, 284, 216)}
        >
          <div className="flex h-8 items-center gap-1 border-b border-(--tile-ring) px-3">
            <span className="size-1.5 rounded-full bg-(--fg)/15" />
            <span className="size-1.5 rounded-full bg-(--fg)/15" />
            <span className="size-1.5 rounded-full bg-(--fg)/15" />
            <span className="ml-2 flex items-center gap-1 rounded-md bg-(--fg)/[0.05] px-2 py-0.5 text-[9px] text-(--fg)/55">
              <LockSimpleIcon
                weight="fill"
                className="size-2.5 text-[#16a34a] dark:text-[#4ade80]"
              />
              admin.your-domain.com
            </span>
          </div>
          <div className="absolute top-8 bottom-0 left-0 w-14 border-r border-(--tile-ring) pt-3">
            <span
              data-a="nav"
              className="absolute left-2 h-[18px] w-10 rounded-md bg-[#e72023]/10"
              style={{ top: 12 }}
            />
            {NAV.map((I, i) => (
              <span
                key={i}
                className="relative mx-auto mb-1.5 grid h-[18px] w-10 place-items-center"
              >
                <I
                  weight={i === 0 ? "fill" : "bold"}
                  className={`size-3 ${i === 0 ? "text-[#e72023]" : "text-(--fg)/40"}`}
                />
              </span>
            ))}
          </div>
        </div>
        {[0, 1].map((i) => (
          <span
            key={i}
            className="absolute rounded-xl bg-(--fg)/[0.04] p-2.5"
            style={at(96 + i * 108, 76, 100, 50)}
          >
            <span className={`block h-1 w-10 ${BAR}`} />
            <span
              data-a={i === 1 ? "k0" : undefined}
              className={`mt-2 block h-2.5 origin-left rounded-full ${i === 1 ? "w-16 bg-[#e72023]/80" : "w-12 bg-(--fg)/40"}`}
            />
          </span>
        ))}
        <div
          className="absolute rounded-xl bg-(--fg)/[0.03] p-2"
          style={at(96, 134, 208, 62)}
        >
          <svg
            viewBox="0 0 192 46"
            className="size-full overflow-visible"
            aria-hidden
          >
            <path
              d="M0 40C20 38 30 28 50 30S80 18 100 20 140 8 192 4"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1.5"
            />
            <path
              data-a="line"
              d="M0 40C20 38 30 28 50 30S80 18 100 20 140 8 192 4"
              fill="none"
              stroke="#e72023"
              strokeWidth="1.6"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              style={{ strokeDashoffset: 1 }}
            />
          </svg>
        </div>
        {[0, 1].map((i) => (
          <span
            key={i}
            className="absolute flex items-center gap-2"
            style={at(96, 206 + i * 18, 208, 12)}
          >
            <span className="size-3 rounded bg-(--fg)/10" />
            <span className={`h-1.5 flex-1 ${BAR}`} />
            <span className="h-1.5 w-8 rounded-full bg-(--fg)/20" />
          </span>
        ))}
      </div>
      <span
        data-a="ring"
        className="pointer-events-none absolute z-10 rounded-xl shadow-[0_0_0_2px_#e72023,0_0_0_6px_rgb(231_32_35/0.15),0_0_24px_rgb(231_32_35/0.35)]"
        style={{ ...box(RING[0]), opacity: 0 }}
      />
      {TIPS.map((t, i) => (
        <div
          key={i}
          data-a={`tip${i}`}
          className="tile absolute z-20 w-[124px] rounded-xl p-2.5"
          style={{ left: t.x, top: t.y, opacity: 0 }}
        >
          <p className="text-[9px] font-semibold text-[#e72023]">
            {m.step} {i + 1}/3
          </p>
          <span className="mt-1.5 block h-1 w-full rounded-full bg-(--fg)/25" />
          <span className={`mt-1 block h-1 w-2/3 ${BAR}`} />
          <span className="mt-2 ml-auto block h-3.5 w-9 rounded-md bg-[#e72023]" />
        </div>
      ))}
      <Pill a="done" style={{ right: 14, top: 18, opacity: 0 }}>
        <Tick /> {m.ready}
      </Pill>
    </Stage>
  );
}

const SUPPORT: Tracks = {
  tile: bob(5, 2),
  ring0: tl(
    { opacity: 0, transform: "scale(1)" },
    [0.1, 0.01, { opacity: 0.6 }],
    [0.11, 0.25, { opacity: 0, transform: "scale(1.7)" }, E.out],
    [0.4, 0.01, { transform: "scale(1)" }],
  ),
  ring1: tl(
    { opacity: 0, transform: "scale(1)" },
    [0.55, 0.01, { opacity: 0.6 }],
    [0.56, 0.25, { opacity: 0, transform: "scale(1.7)" }, E.out],
    [0.85, 0.01, { transform: "scale(1)" }],
  ),
  icon: tl(
    { transform: "rotate(0deg) scale(1)" },
    [0.1, 0.05, { transform: "rotate(-6deg) scale(1.06)" }, E.out],
    [0.15, 0.1, { transform: "rotate(0deg) scale(1)" }, E.back],
    [0.55, 0.05, { transform: "rotate(6deg) scale(1.06)" }, E.out],
    [0.6, 0.1, { transform: "rotate(0deg) scale(1)" }, E.back],
  ),
  chat: pop(0.2, 0.55),
  dots: tl(
    { opacity: 1 },
    [0.42, 0.03, { opacity: 0 }],
    [0.6, 0.01, { opacity: 1 }],
  ),
  msg: tl(
    { opacity: 0 },
    [0.43, 0.03, { opacity: 1 }],
    [0.58, 0.01, { opacity: 0 }],
  ),
  fixed: pop(0.62, 0.92),
};

function Support({ m }: { m: Mock }) {
  return (
    <Stage w={340} h={SH} T={8000} tracks={SUPPORT}>
      <div className="absolute inset-0" style={{ top: 16 }}>
        <svg
          width="340"
          height="256"
          className="absolute inset-0 text-(--fg)"
          fill="none"
          aria-hidden
        >
          <path
            d="M0 132H96M244 132H340M0 84H60M280 84H340M0 180H60M280 180H340"
            stroke="currentColor"
            strokeOpacity="0.12"
          />
          <path
            d="M0 132H96M244 132H340"
            stroke="#e72023"
            strokeOpacity="0.5"
            strokeWidth="1.25"
            strokeDasharray="2 8"
            className="animate-flow"
          />
        </svg>
        <div data-a="tile" className="absolute" style={at(96, 58, 148, 148)}>
          <span
            data-a="ring0"
            className="absolute inset-0 rounded-[36px] ring-2 ring-[#e72023]/45"
            style={{ opacity: 0 }}
          />
          <span
            data-a="ring1"
            className="absolute inset-0 rounded-[36px] ring-2 ring-[#e72023]/45"
            style={{ opacity: 0 }}
          />
          <div className="tile grid size-full place-items-center rounded-[36px] shadow-[0_30px_50px_-20px_rgb(231_32_35/0.5)]">
            <span
              data-a="icon"
              className={`${glossTile} size-[96px] rounded-[28px] shadow-[0_18px_30px_-10px_rgb(231_32_35/0.7)]`}
            >
              <ShieldCheckIcon
                weight="fill"
                className="relative size-14 drop-shadow-[0_3px_4px_rgb(110_5_15/0.45)]"
              />
            </span>
          </div>
        </div>
        <span
          data-a="chat"
          className="tile absolute z-10 flex items-center gap-2 rounded-2xl rounded-bl-md px-3 py-2"
          style={{ left: 186, top: 14, opacity: 0 }}
        >
          <ChatCircleDotsIcon weight="fill" className="size-4 text-[#e72023]" />
          <span className="relative h-3 w-[72px]">
            <span
              data-a="dots"
              className="absolute inset-0 flex items-center gap-1"
            >
              <span className="size-1.5 animate-bounce rounded-full bg-(--fg)/50" />
              <span className="size-1.5 animate-bounce rounded-full bg-(--fg)/50 [animation-delay:0.15s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-(--fg)/50 [animation-delay:0.3s]" />
            </span>
            <span
              data-a="msg"
              className="absolute inset-0 text-[11px] leading-3 font-semibold whitespace-nowrap"
              style={{ opacity: 0 }}
            >
              {m.support}
            </span>
          </span>
        </span>
        <Pill a="fixed" style={{ left: 22, top: 200, opacity: 0 }}>
          <Tick /> {m.fixed}
        </Pill>
      </div>
    </Stage>
  );
}

const CARDS: { key: Key; span: string; art: (p: { m: Mock }) => ReactNode }[] =
  [
    { key: "source", span: "lg:col-span-4", art: Source },
    { key: "quote", span: "lg:col-span-2", art: Quote },
    { key: "agile", span: "lg:col-span-2", art: Agile },
    { key: "setup", span: "lg:col-span-2", art: Setup },
    { key: "support", span: "lg:col-span-2", art: Support },
  ];

export function CommitSection({ lang }: { lang: Lang }) {
  const t = TEXT[lang].commit;
  const RX = (x: string, r = "entry 5% cover 30%") =>
    ({ "--rx": x, animationRange: r }) as CSSProperties;
  return (
    <section
      id="commit"
      className="mx-auto max-w-7xl scroll-mt-24 overflow-x-clip px-6 py-24"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2
            className="reveal-x max-w-2xl text-4xl font-semibold tracking-tight text-balance font-stretch-125% sm:text-5xl"
            style={RX("-48px")}
          >
            {t.title}
          </h2>
          <p
            className="reveal-x mt-4 max-w-xl text-lg text-(--fg)/60"
            style={RX("-32px", "entry 15% cover 40%")}
          >
            {t.desc}
          </p>
        </div>
        <a
          href="/contact"
          className={`reveal-x group inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:brightness-110 ${ACCENT}`}
          style={RX("32px")}
        >
          {TEXT[lang].hero.primary}
          <ArrowRightIcon
            weight="bold"
            className="size-4 transition-transform group-hover:translate-x-0.5"
          />
        </a>
      </div>
      <ul className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
        {CARDS.map(({ key, span, art: Art }, i) => (
          <li
            key={key}
            className={`reveal-x min-w-0 ${span}`}
            style={RX(
              i % 2 ? "28px" : "-28px",
              `entry ${(i % 3) * 4}% entry ${70 + (i % 3) * 8}%`,
            )}
          >
            <div className="flex h-full flex-col rounded-[26px] bg-(--island) p-2 [box-shadow:var(--card-shadow)]">
              <div
                aria-hidden
                className="panel-tint relative flex h-72 items-center justify-center overflow-hidden rounded-[20px] text-(--fg)"
              >
                <Art m={t.mock} />
              </div>
              <div className="px-4 pt-5 pb-4">
                <h3 className="text-[17px] font-semibold tracking-tight">
                  {t.items[key][0]}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-(--fg)/55">
                  {t.items[key][1]}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
