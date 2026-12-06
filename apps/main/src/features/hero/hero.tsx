import { Bell, MessageCircle, MousePointer2 } from "lucide-react";
import { useId, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { BrandMark, BrandWordmark } from "~/components/brand-mark";
import { MARK_PATHS } from "~/features/light-grid/light-grid";

const TECH = [
  ["react", "React"],
  ["nextdotjs", "Next.js"],
  ["typescript", "TypeScript"],
  ["nodedotjs", "Node.js"],
  ["nestjs", "NestJS"],
  ["flutter", "Flutter"],
  ["gopher", "Go"],
  ["python", "Python"],
  ["dotnet", ".NET"],
  ["java", "Java"],
  ["postgresql", "PostgreSQL"],
  ["mongodb", "MongoDB"],
  ["redis", "Redis"],
  ["docker", "Docker"],
  ["kubernetes", "Kubernetes"],
  ["aws", "AWS"],
  ["cloudflare", "Cloudflare"],
  ["tailwind-css", "Tailwind CSS"],
  ["figma", "Figma"],
] as const;

const ROWS = [TECH.slice(0, 10), TECH.slice(10)];

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black";

const HIDDEN = {
  up: "translate-y-6 opacity-0 blur-sm",
  blur: "scale-95 opacity-0 blur-lg",
  tilt: "translate-y-16 rotate-x-[24deg] opacity-0 blur-sm",
};
const EASE = "ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none";

function Reveal({ ready, delay, variant = "up", className = "", children }: { ready: boolean; delay: number; variant?: keyof typeof HIDDEN; className?: string; children: ReactNode }) {
  return (
    <div
      className={`transition-[opacity,translate,scale,transform,filter] duration-1200 ${EASE} ${ready ? "blur-none" : HIDDEN[variant]} ${className}`}
      style={{ transitionDelay: ready ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}

function Words({ text, ready, delay }: { text: string; ready: boolean; delay: number }) {
  return text.split(" ").map((w, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span
        className={`inline-block transition-[opacity,translate,filter] duration-1000 ${EASE} ${ready ? "blur-none" : "translate-y-[0.35em] opacity-0 blur-md"}`}
        style={{ transitionDelay: ready ? `${delay + i * 55}ms` : "0ms" }}
      >
        {w}
      </span>
    </span>
  ));
}

function spotlight(e: React.PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
}

function Skeleton({ className = "" }: { className?: string }) {
  return <span className={`block h-1.5 rounded-full bg-white/15 ${className}`} />;
}

const HUB = { x: 150, y: 58 };
const NODES = [
  { label: "ERP", x: 58, y: 152 },
  { label: "CRM", x: 150, y: 152 },
  { label: "API", x: 242, y: 152 },
];
const LOOP = 1.8;

function SoftwareArt() {
  const id = useId().replace(/:/g, "");
  const markScale = 34 / 499.5;
  return (
    <svg viewBox="0 0 300 192" className="loop size-full" fill="none" aria-hidden>
      <defs>
        <filter id={`g${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id={`h${id}`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={HUB.x} cy={HUB.y} r="58" fill={`url(#h${id})`}>
        <animate attributeName="r" values="46;60;46" dur="3.6s" repeatCount="indefinite" />
      </circle>
      {[{ r: 40, dur: 24, dash: "1 7" }, { r: 48, dur: 36, dash: "16 10 2 10" }].map((o, i) => (
        <circle key={o.r} cx={HUB.x} cy={HUB.y} r={o.r} stroke="#fff" strokeOpacity={0.22 - i * 0.08} strokeDasharray={o.dash} strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" from={`${i ? 360 : 0} ${HUB.x} ${HUB.y}`} to={`${i ? 0 : 360} ${HUB.x} ${HUB.y}`} dur={`${o.dur}s`} repeatCount="indefinite" />
        </circle>
      ))}
      {NODES.map((n, i) => {
        const d = `M${HUB.x} ${HUB.y + 26} C${HUB.x} ${HUB.y + 70} ${n.x} ${n.y - 60} ${n.x} ${n.y - 14}`;
        const begin = `${(i * LOOP) / 3}s`;
        return (
          <g key={n.label}>
            <path d={d} stroke="rgb(255 255 255 / 0.14)" strokeDasharray="3 4" />
            <circle className="packet" r="2.6" fill="#fff" filter={`url(#g${id})`}>
              <animateMotion dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" path={d} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".5 0 .5 1" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
            </circle>
            <rect x={n.x - 26} y={n.y - 14} width="52" height="28" rx="8" fill="rgb(255 255 255 / 0.05)" stroke="#fff" strokeOpacity="0.15">
              <animate attributeName="stroke-opacity" values=".15;.15;.9;.15" keyTimes="0;.8;.92;1" dur={`${LOOP}s`} begin={begin} repeatCount="indefinite" />
            </rect>
            <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#fff" fillOpacity="0.85" fontSize="11" fontWeight="500" filter={`url(#g${id})`}>
              {n.label}
            </text>
          </g>
        );
      })}
      <rect x={HUB.x - 28} y={HUB.y - 28} width="56" height="56" rx="16" fill="rgb(20 20 20 / 0.9)" stroke="#fff" strokeOpacity="0.25" />
      <g transform={`translate(${HUB.x - 17} ${HUB.y - 15.5}) scale(${markScale}) translate(0 -28.45)`} fill="#fff" filter={`url(#g${id})`}>
        {MARK_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

function WebArt() {
  return (
    <div className="loop relative flex h-full items-end justify-center px-6 pt-7">
      <div className="relative w-full overflow-hidden rounded-t-xl bg-neutral-950/80 ring-1 ring-white/15 shadow-[0_0_50px_-12px_rgb(255_255_255/0.35)]">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
          <span className="size-2 rounded-full bg-white/25" />
          <span className="size-2 rounded-full bg-white/25" />
          <span className="size-2 rounded-full bg-white/25" />
          <span className="ml-2 flex flex-1 items-center rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] text-white/70">
            defeat.vn
            <span className="ml-px h-2.5 w-px animate-[caret_1s_steps(1)_infinite] bg-white" />
          </span>
        </div>
        <div className="relative h-px overflow-hidden bg-white/5">
          <span className="absolute inset-0 animate-[shimmer_2.2s_ease-in-out_infinite] bg-linear-to-r from-transparent via-white to-transparent" />
        </div>
        <div className="grid grid-cols-3 gap-2 p-3">
          <div className="relative col-span-3 h-14 overflow-hidden rounded-lg bg-linear-to-br from-white/20 to-white/[0.04]">
            <span className="absolute inset-0 animate-[shimmer_3s_ease-in-out_infinite] bg-linear-to-r from-transparent via-white/25 to-transparent" />
            <span className="absolute top-3 left-3 flex w-1/2 flex-col gap-1.5">
              <Skeleton className="w-full bg-white/40" />
              <Skeleton className="w-2/3" />
            </span>
          </div>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-10 animate-[glow-pulse_3s_ease-in-out_infinite] rounded-lg bg-white/[0.07] ring-1 ring-white/10"
              style={{ animationDelay: `${i * 0.5}s` }}
            />
          ))}
        </div>
      </div>
      <span className="absolute right-[calc(1.5rem+60px)] bottom-[58px] size-6 animate-[click-ring_4s_ease-in-out_infinite] rounded-full border border-white" />
      <MousePointer2 className="absolute right-[1.5rem] bottom-6 size-5 animate-[pointer_4s_ease-in-out_infinite] fill-white text-white drop-shadow-[0_0_8px_rgb(255_255_255/0.8)]" />
    </div>
  );
}

function MobileArt() {
  return (
    <div className="loop relative flex h-full items-end justify-center pt-5">
      <div className="h-44 w-30 rounded-t-[1.6rem] bg-neutral-950/80 p-2 ring-1 ring-white/20 shadow-[0_0_50px_-10px_rgb(255_255_255/0.4)]">
        <div className="mx-auto mb-4 h-1.5 w-9 rounded-full bg-white/20" />
        <div className="grid grid-cols-3 gap-2 px-1">
          {Array.from({ length: 9 }, (_, i) => (
            <span
              key={i}
              className="aspect-square animate-[glow-pulse_2.7s_ease-in-out_infinite] rounded-lg bg-white/15"
              style={{ animationDelay: `${(i % 3) * 0.3 + Math.floor(i / 3) * 0.3}s` }}
            />
          ))}
        </div>
      </div>
      {[0, 1].map((i) => (
        <div
          key={i}
          className="absolute top-6 left-1/2 -ml-24 flex w-48 animate-[notify_5s_ease-in-out_infinite] items-center gap-2.5 rounded-2xl bg-neutral-900/90 p-2.5 opacity-0 ring-1 ring-white/20 shadow-[0_10px_40px_-8px_rgb(255_255_255/0.35)] backdrop-blur"
          style={{ animationDelay: `${i * 2.5}s` }}
        >
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white text-black shadow-[0_0_16px_rgb(255_255_255/0.6)]">
            {i === 0 ? <Bell className="size-3.5" /> : <MessageCircle className="size-3.5" />}
          </span>
          <span className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="w-4/5 bg-white/40" />
            <Skeleton className="w-1/2" />
          </span>
        </div>
      ))}
      <div className="absolute bottom-3 left-4 flex gap-1.5">
        {[["apple", "iOS"], ["android", "Android"]].map(([icon, n]) => (
          <span key={n} className="flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 text-[10px] text-white/80 ring-1 ring-white/15 backdrop-blur">
            <img src={`/tech/${icon}.svg`} alt="" width={12} height={12} className="size-3 opacity-80 invert" />
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}

const CARDS = [
  { key: "software", art: SoftwareArt },
  { key: "web", art: WebArt },
  { key: "mobile", art: MobileArt },
] as const;

export function Hero({ ready = true }: { ready?: boolean }) {
  const { t } = useTranslation();
  return (
    <main className="relative z-10 flex min-h-dvh flex-col items-center px-5 pt-32 pb-20 text-center [text-shadow:0_0_18px_rgb(255_255_255/0.3)] sm:pt-36">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[60rem] bg-[radial-gradient(140%_45%_at_50%_30%,rgb(0_0_0/0.85),rgb(0_0_0/0.5)_60%,transparent_85%)] sm:bg-[radial-gradient(70%_42%_at_50%_34%,rgb(0_0_0/0.82),rgb(0_0_0/0.4)_55%,transparent_80%)]"
      />
      <h1 className="max-w-5xl text-4xl leading-[1.12] font-semibold tracking-tight text-balance text-white [text-shadow:0_0_40px_rgb(255_255_255/0.45),0_0_12px_rgb(255_255_255/0.3)] sm:text-6xl">
        <Words text={t("hero.titleTop")} ready={ready} delay={80} />
        <br />
        <Words text={t("hero.titleBefore")} ready={ready} delay={260} />{" "}
        <span
          className={`relative mx-1 inline-grid size-[1.05em] -translate-y-[0.08em] place-items-center overflow-hidden rounded-[0.28em] bg-white/[0.08] align-middle ring-1 ring-white/20 shadow-[0_0_48px_-6px_rgb(255_255_255/0.45)] backdrop-blur-md transition-[opacity,rotate,scale,filter] duration-1400 ${EASE} ${ready ? "-rotate-6 blur-none" : "rotate-[-60deg] scale-40 opacity-0 blur-md"}`}
          style={{ transitionDelay: ready ? "420ms" : "0ms" }}
        >
          <span className="absolute inset-0 animate-[sheen_4.5s_ease-in-out_infinite] bg-linear-to-r from-transparent via-white/30 to-transparent motion-reduce:hidden" />
          <BrandMark className="h-[0.48em] w-auto text-white" />
        </span>{" "}
        <Words text={t("hero.titleAfter")} ready={ready} delay={480} />
      </h1>

      <Reveal ready={ready} delay={560} variant="blur">
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-pretty text-white/60 sm:text-lg">{t("hero.desc").split("DEFEAT").map((part, i) => (
            <span key={i}>
              {i > 0 && (
                <>
                  <span className="sr-only">DEFEAT</span>
                  <BrandWordmark className="inline-block h-[0.72em] w-auto align-baseline text-white drop-shadow-[0_0_10px_rgb(255_255_255/0.45)]" />
                </>
              )}
              {part}
            </span>
          ))}</p>
      </Reveal>

      <Reveal ready={ready} delay={680} variant="blur" className="mt-9 flex flex-wrap justify-center gap-3">
        <Link
          to="/contact"
          className={`${FOCUS} flex h-11 items-center rounded-full bg-white px-6 text-sm font-semibold text-black shadow-[0_8px_40px_-6px_rgb(255_255_255/0.45)] transition hover:bg-white/90`}
        >
          {t("cta.quote")}
        </Link>
        <Link
          to="/products"
          className={`${FOCUS} flex h-11 items-center rounded-full bg-white/[0.04] px-6 text-sm font-semibold text-white ring-1 ring-white/15 backdrop-blur-md transition-colors hover:bg-white/[0.08]`}
        >
          {t("cta.products")}
        </Link>
      </Reveal>

      <Reveal ready={ready} delay={780} className="mt-16 w-full max-w-3xl">
        <p className="flex items-center justify-center gap-3 text-sm font-medium text-white">
          <span className="h-px w-12 bg-linear-to-r from-transparent to-white/40" />
          <span className="rounded-full bg-black/70 px-4 py-1.5 ring-1 ring-white/10 backdrop-blur-md">{t("tech.title")}</span>
          <span className="h-px w-12 bg-linear-to-l from-transparent to-white/40" />
        </p>
        <div className="mt-6 flex flex-col gap-6 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
          {ROWS.map((row, r) => (
            <ul key={r} className={`flex w-max motion-reduce:animate-none ${r ? "animate-[marquee_50s_linear_infinite_reverse]" : "animate-[marquee_50s_linear_infinite]"} hover:[animation-play-state:paused]`}>
              {[...row, ...row].map(([slug, name], i) => (
                <li key={i} aria-hidden={i >= row.length} className="shrink-0 pr-12">
                  <img
                    src={`/tech/${slug}.svg`}
                    alt={i < row.length ? name : ""}
                    title={name}
                    width={40}
                    height={40}
                    loading="lazy"
                    className={`size-10 object-contain opacity-75 transition-opacity hover:opacity-100 ${slug === "gopher" ? "grayscale brightness-[1.7] contrast-110 drop-shadow-[0_0_8px_rgb(255_255_255/0.3)]" : "invert drop-shadow-[0_0_8px_rgb(255_255_255/0.5)]"}`}
                  />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </Reveal>

      <div className="mt-16 grid w-full max-w-5xl gap-4 text-left perspective-[1400px] md:grid-cols-3">
        {CARDS.map(({ key, art: Art }, i) => (
          <Reveal key={key} ready={ready} delay={880 + i * 120} variant="tilt">
            <article onPointerMove={spotlight} className="beam group relative h-full rounded-3xl bg-white/[0.03] p-2 ring-1 ring-white/10 backdrop-blur-xl transition-[background-color,box-shadow,translate] duration-500 hover:-translate-y-1 hover:bg-white/[0.05] hover:shadow-[0_0_60px_-12px_rgb(255_255_255/0.3)]" style={{ animationDelay: `${-i * 2.3}s` }}>
              <span aria-hidden className="pointer-events-none absolute inset-0 rounded-3xl bg-[radial-gradient(360px_circle_at_var(--x,50%)_var(--y,0%),rgb(255_255_255/0.1),transparent_45%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <div className="h-48 overflow-hidden rounded-2xl bg-[radial-gradient(120%_90%_at_50%_0%,rgb(255_255_255/0.12),transparent_70%)] ring-1 ring-white/5">
                <Art />
              </div>
              <div className="px-3 pt-4 pb-3">
                <h2 className="text-base font-semibold text-white">{t(`services.${key}.title`)}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-white/65">{t(`services.${key}.desc`)}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </main>
  );
}
