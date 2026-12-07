import { Button } from "@defeat/ui/components/button";
import { Card, CardContent } from "@defeat/ui/components/card";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { spotlight } from "~/features/hero/hero";
import {
  CloudArt,
  SourceArt,
  TeamArt,
} from "~/features/home/more-art";
import { ProcessScreen } from "~/features/home/process-art";

const MORE = [
  {
    key: "team",
    art: TeamArt,
    span: "md:col-span-3",
    ratio: "aspect-[480/192]",
    glyphs: [
      "M3.5 13v-3M8 13V6.5M12.5 13V3",
      "M12.8 9.5A5 5 0 1 1 11.5 4.4M12 2.5v2.4H9.6",
      "M3 4.5h10v8.5H3zM3 7.5h10M5.8 3v3M10.2 3v3",
    ],
  },
  {
    key: "source",
    art: SourceArt,
    span: "md:col-span-2",
    ratio: "aspect-[320/192]",
    glyphs: [
      "M9 2 4 9h4l-1 5 5-7H8z",
      "M4 2.5h5l3 3v8H4zM6.4 9.4l1.2 1.2 2.2-2.4",
      "M3 5h10M3 11h10M6 3.5v3M10 9.5v3",
    ],
  },
  {
    key: "cloud",
    art: CloudArt,
    span: "md:col-span-5 md:flex-row md:[&>div:first-of-type]:h-64 md:[&>div:first-of-type]:flex-[1.8] md:[&>div:last-child]:justify-center md:[&>div:last-child]:px-8",
    ratio: "aspect-[600/200]",
    glyphs: [
      "M5 5.5a2.5 2.5 0 1 0 0 5c2.5 0 3.5-5 6-5a2.5 2.5 0 1 1 0 5c-2.5 0-3.5-5-6-5",
      "M2 8h3l1.5-3.5 3 7L11 8h3",
      "M8 2.5 13 4.4V8c0 3-2.2 4.9-5 5.9C5.2 12.9 3 11 3 8V4.4zM6 8l1.4 1.4L10.2 6.7",
    ],
  },
] as const;
const GLYPHS = "#%&*+=<>/\\|01ABCDEFKXYZ";

function Decode({ text }: { text: string }) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return setOut(text);
    const chars = [...new Intl.Segmenter().segment(text)].map((s) => s.segment);
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const done = Math.floor(((now - start) / 650) * chars.length);
      setOut(
        chars
          .map((c, i) =>
            i < done || c === " "
              ? c
              : GLYPHS[(Math.random() * GLYPHS.length) | 0],
          )
          .join(""),
      );
      if (done < chars.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text]);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{out}</span>
    </>
  );
}

export function Services() {
  const { t } = useTranslation();
  return (
    <section
      id="services"
      className="relative z-10 mx-auto max-w-6xl scroll-mt-20 px-5 pt-24 pb-32"
    >
      <div className="grid items-end gap-6 md:grid-cols-[1fr_1fr]">
        <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          {t("nav.services")}
        </h2>
        <p className="max-w-md text-[15px] leading-relaxed text-pretty text-white/55 md:justify-self-end md:text-right">
          {t("servicesIntro")}
        </p>
      </div>
      <div className="mt-14 grid gap-4 md:grid-cols-5">
        {MORE.map(({ key, art: Art, span, ratio, glyphs }) => (
          <Card
            key={key}
            onPointerMove={spotlight}
            className={`group relative gap-0 rounded-3xl bg-white/[0.03] p-2 ring-white/10 transition-colors duration-500 hover:bg-white/[0.05] ${span}`}
          >
            <span
              aria-hidden
              className="dotfield pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
            <div className={`relative overflow-hidden rounded-2xl bg-[radial-gradient(120%_90%_at_50%_0%,rgb(255_255_255/0.1),transparent_70%)] ring-1 ring-white/5 md:aspect-auto md:h-56 ${ratio}`}>
              <Art />
            </div>
            <CardContent className="relative flex flex-1 flex-col px-4 pt-5 pb-4">
              <h3 className="text-lg font-semibold text-white">
                {t(`services.${key}.title`)}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-white/60">
                {t(`services.${key}.desc`)}
              </p>
              <ul className="mt-5 divide-y divide-white/[0.06] border-y border-white/[0.06]">
                {t(`services.${key}.points`, { returnObjects: true }).map(
                  (p, i) => (
                    <li
                      key={p}
                      className="group/pt flex items-center gap-3 py-2.5 text-[13px] leading-snug text-white/70 transition-colors duration-300 hover:text-white"
                    >
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-gradient-to-b from-white/[0.09] to-white/[0.02] ring-1 ring-white/10 transition-[box-shadow,background-color] duration-300 group-hover/pt:bg-white/10 group-hover/pt:shadow-[0_0_14px_rgb(255_255_255/0.18)]">
                        <svg
                          viewBox="0 0 16 16"
                          aria-hidden
                          className="size-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d={glyphs[i]} />
                        </svg>
                      </span>
                      <span className="flex-1 text-pretty">{p}</span>
                    </li>
                  ),
                )}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function Process() {
  const { t } = useTranslation();
  const steps = t("process.steps", { returnObjects: true });
  const ref = useRef<HTMLElement>(null);
  const [tick, setTick] = useState(0);
  const n = steps.length;
  const slots = 5;

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current!;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      el.style.setProperty("--p", String(p));
      setTick(Math.min(n * slots - 1, Math.floor(p * n * slots)));
    };
    const onScroll = () => (raf ||= requestAnimationFrame(update));
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [n]);

  const idx = Math.floor(tick / slots);
  const slot = tick % slots;

  const jump = (i: number) => {
    const el = ref.current!;
    scrollTo({
      top: el.offsetTop + ((i + 0.02) / n) * (el.offsetHeight - innerHeight),
      behavior: "smooth",
    });
  };

  return (
    <section
      id="process"
      ref={ref}
      className="relative z-10 scroll-mt-0"
      style={{ height: `${n * 80 + 60}vh` }}
    >
      <div className="sticky top-0 mx-auto flex h-dvh max-w-6xl flex-col justify-center px-5 pt-20 pb-8">
        <div className="grid gap-x-14 gap-y-2 md:grid-cols-[1fr_1.15fr] md:items-end">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            {t("process.title")}
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-pretty text-white/50">
            {t("process.desc")}
          </p>
        </div>

        <div className="mt-5 grid gap-5 md:mt-10 md:grid-cols-[1fr_1.15fr] md:items-center md:gap-14">
          <div className="order-2 grid md:order-1">
            <p
              aria-hidden
              className="[grid-area:1/1] self-start text-sm font-semibold text-white/40 tabular-nums"
            >
              {String(idx + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </p>
            {steps.map((s, i) => (
              <div
                key={s.title}
                aria-hidden={i !== idx}
                className={`[grid-area:2/1] transition-[opacity,translate] duration-500 ${i === idx ? "opacity-100" : i < idx ? "pointer-events-none -translate-y-4 opacity-0" : "pointer-events-none translate-y-4 opacity-0"}`}
              >
                <h3 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:mt-2 sm:text-4xl">
                  {i === idx ? <Decode text={s.title} /> : s.title}
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/60 sm:mt-4 sm:text-[15px]">
                  {s.desc}
                </p>
                <p className="mt-4 text-xs text-white/35 sm:mt-7">
                  {t("process.includes")}
                </p>
                <ul className="mt-2.5 grid max-w-lg grid-cols-2 gap-x-6 gap-y-2 sm:gap-x-8 sm:gap-y-2.5">
                  {s.items.map((item, j) => {
                    const on = i < idx || (i === idx && j < slot);
                    return (
                      <li
                        key={item}
                        className={`flex items-start gap-3 text-sm transition-colors duration-300 ${on ? "text-white" : "text-white/35"}`}
                      >
                        <span
                          className={`mt-[7px] size-1.5 shrink-0 rounded-full transition-all duration-300 ${on ? "bg-white shadow-[0_0_10px_2px_rgb(255_255_255/0.6)]" : "bg-white/20"}`}
                        />
                        {item}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          <div className="process-tilt order-1 -ml-[4%] aspect-[400/260] w-full md:order-2 md:ml-0">
            <ProcessScreen step={idx} />
          </div>
        </div>

        <ol className="relative mt-8 grid grid-cols-4 [container-type:inline-size] sm:mt-12">
          <span
            aria-hidden
            className="absolute inset-x-0 top-[4px] h-px bg-white/10"
          />
          <span
            aria-hidden
            className="absolute inset-x-0 top-[4px] h-px origin-left bg-linear-to-r from-white/10 via-white/50 to-white"
            style={{ scale: "var(--p, 0) 1" }}
          />
          <span
            aria-hidden
            className="absolute top-0 left-0 -ml-[40px] h-[9px] w-[40px] bg-linear-to-r from-transparent to-white/70 blur-[3px]"
            style={{
              translate: "calc(var(--p, 0) * 100cqw) 0",
              opacity: "min(1, calc(var(--p, 0) * 30))",
            }}
          />
          {steps.map((s, i) => (
            <li key={s.title} className="relative pr-3">
              <Button
                variant="ghost"
                onClick={() => jump(i)}
                aria-current={i === idx ? "step" : undefined}
                className="group block h-auto w-full cursor-pointer rounded-none border-0 p-0 pt-6 text-left font-normal whitespace-normal hover:bg-transparent focus-visible:ring-0 active:not-aria-[haspopup]:translate-y-0 dark:hover:bg-transparent"
              >
                <span
                  aria-hidden
                  className={`absolute top-0 left-0 size-[9px] rounded-full border transition-all duration-500 ${i < idx ? "border-white bg-white" : i === idx ? "border-white bg-black shadow-[0_0_0_4px_rgb(255_255_255/0.08),0_0_14px_2px_rgb(255_255_255/0.5)]" : "border-white/25 bg-black"}`}
                />
                <span
                  className={`block text-[11px] tabular-nums transition-colors duration-300 ${i === idx ? "text-white/60" : "text-white/25"}`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={`mt-1 line-clamp-2 block text-xs leading-snug text-pretty transition-colors duration-300 group-hover:text-white group-focus-visible:text-white group-focus-visible:underline sm:text-sm ${i === idx ? "text-white" : "text-white/35"}`}
                >
                  {s.title}
                </span>
              </Button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
