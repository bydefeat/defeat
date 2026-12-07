import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { BrandWordmark } from "~/components/brand-mark";
import { TECH } from "~/config/tech";
import {
  LogoBadge,
  MobileArt,
  SoftwareArt,
  WebArt,
} from "~/features/hero/service-art";

const ROWS = [TECH.slice(0, 10), TECH.slice(10)];

const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black";

const HIDDEN = {
  up: "translate-y-6 opacity-0 blur-sm",
  blur: "scale-95 opacity-0 blur-lg",
  tilt: "translate-y-16 rotate-x-[24deg] opacity-0 blur-sm",
};
const EASE = "ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none";

function Reveal({
  ready,
  delay,
  variant = "up",
  className = "",
  children,
}: {
  ready: boolean;
  delay: number;
  variant?: keyof typeof HIDDEN;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`transition-[opacity,translate,scale,transform,filter] duration-1200 ${EASE} ${ready ? "blur-none" : HIDDEN[variant]} ${className}`}
      style={{ transitionDelay: ready ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}

function Words({
  text,
  ready,
  delay,
}: {
  text: string;
  ready: boolean;
  delay: number;
}) {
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
      <h1 className="max-w-5xl text-[1.75rem] leading-[1.18] sm:leading-[1.12] font-semibold tracking-tight text-balance text-white [text-shadow:0_0_40px_rgb(255_255_255/0.45),0_0_12px_rgb(255_255_255/0.3)] sm:text-5xl lg:text-6xl">
        <Words text={t("hero.titleTop")} ready={ready} delay={80} />{" "}
        <br className="hidden sm:inline" />
        <Words text={t("hero.titleBefore")} ready={ready} delay={260} />{" "}
        <span
          className={`mx-1 inline-block size-[1.2em] -translate-y-[0.06em] align-middle drop-shadow-[0_12px_22px_rgb(255_255_255/0.22)] transition-[opacity,rotate,scale,filter] duration-1400 ${EASE} ${ready ? "blur-none" : "rotate-[-60deg] scale-40 opacity-0 blur-md"}`}
          style={{ transitionDelay: ready ? "420ms" : "0ms" }}
        >
          <LogoBadge className="size-full" />
        </span>{" "}
        <Words text={t("hero.titleAfter")} ready={ready} delay={480} />
      </h1>

      <Reveal ready={ready} delay={560} variant="blur">
        <p className="mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-pretty text-white/60 sm:text-lg">
          {t("hero.desc")
            .split("DEFEAT")
            .map((part, i) => (
              <span key={i}>
                {i > 0 && (
                  <>
                    <span className="sr-only">DEFEAT</span>
                    <BrandWordmark className="inline-block h-[0.72em] w-auto align-baseline text-white drop-shadow-[0_0_10px_rgb(255_255_255/0.45)]" />
                  </>
                )}
                {part}
              </span>
            ))}
        </p>
      </Reveal>

      <Reveal
        ready={ready}
        delay={680}
        variant="blur"
        className="mt-9 flex flex-wrap justify-center gap-3"
      >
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
          <span className="h-px w-6 bg-linear-to-r sm:w-12 from-transparent to-white/40" />
          <span className="rounded-full bg-black/70 px-4 py-1.5 whitespace-nowrap ring-1 ring-white/10 backdrop-blur-md">
            {t("tech.title")}
          </span>
          <span className="h-px w-6 bg-linear-to-l sm:w-12 from-transparent to-white/40" />
        </p>
        <div className="mt-6 flex flex-col gap-6 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
          {ROWS.map((row, r) => (
            <ul
              key={r}
              className={`flex w-max motion-reduce:animate-none ${r ? "animate-[marquee_50s_linear_infinite_reverse]" : "animate-[marquee_50s_linear_infinite]"} hover:[animation-play-state:paused]`}
            >
              {[...row, ...row].map(([slug, name, color], i) => (
                <li
                  key={i}
                  aria-hidden={i >= row.length}
                  className="shrink-0 pr-12"
                >
                  <img
                    src={`/tech/${slug}.svg`}
                    alt={i < row.length ? name : ""}
                    title={name}
                    width={40}
                    height={40}
                    loading="lazy"
                    className="size-10 object-contain opacity-90 transition-[opacity,filter] duration-300 hover:opacity-100"
                    style={{
                      filter: `drop-shadow(0 0 6px ${color}aa) drop-shadow(0 0 18px ${color}55)`,
                    }}
                  />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </Reveal>

      <div className="mt-16 grid w-full max-w-5xl gap-4 text-left perspective-[1400px] md:grid-cols-3">
        {CARDS.map(({ key, art: Art }, i) => (
          <article
            key={key}
            onPointerMove={spotlight}
            className={`beam group relative h-full rounded-3xl bg-white/[0.03] p-2 ring-1 ring-white/10 backdrop-blur-xl ${EASE} hover:bg-white/[0.05] hover:shadow-[0_0_60px_-12px_rgb(255_255_255/0.3)] ${ready ? "blur-none" : HIDDEN.tilt}`}
            style={{
              animationDelay: `${-i * 2.3}s`,
              transitionProperty:
                "opacity,translate,transform,filter,background-color,box-shadow",
              transitionDuration: "1200ms,1200ms,1200ms,1200ms,500ms,500ms",
              transitionDelay: ready
                ? Array(4)
                    .fill(`${600 + i * 120}ms`)
                    .concat("0ms", "0ms")
                    .join(",")
                : "0ms",
            }}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-3xl bg-[radial-gradient(360px_circle_at_var(--x,50%)_var(--y,0%),rgb(255_255_255/0.1),transparent_45%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
            <div className="h-48 overflow-hidden rounded-2xl bg-[radial-gradient(120%_90%_at_50%_0%,rgb(255_255_255/0.12),transparent_70%)] ring-1 ring-white/5">
              <Art />
            </div>
            <div className="px-3 pt-4 pb-3">
              <h2 className="text-base font-semibold text-white">
                {t(`services.${key}.title`)}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-white/65">
                {t(`services.${key}.desc`)}
              </p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
