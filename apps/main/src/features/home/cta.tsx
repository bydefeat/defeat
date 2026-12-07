import { Button } from "@defeat/ui/components/button";
import { Card } from "@defeat/ui/components/card";
import { Separator } from "@defeat/ui/components/separator";
import { ToggleGroup, ToggleGroupItem } from "@defeat/ui/components/toggle-group";
import { host } from "@defeat/ui/lib/brand";
import { useEffect, useRef, useState, type Ref } from "react";
import { useTranslation } from "react-i18next";
import { Branded, WORDMARK_PATHS } from "~/components/brand-mark";
import { ArrowIcon, GithubIcon, MailIcon, PhoneIcon, TelegramIcon, ZaloIcon } from "~/components/icons";
import { toast } from "sonner";
import { contact, site } from "~/config/site";
import { FOCUS } from "~/features/hero/hero";

const SERVICES = ["software", "web", "mobile", "team", "source", "cloud"] as const;
const GLYPHS = "#%&*+=<>/\\|01ABCDEFKXYZ";
const DENSE = "#%&@$8B0XKZ";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function useTyped(target: string) {
  const [out, setOut] = useState(target);
  useEffect(() => {
    if (reduced()) return setOut(target);
    const id = setInterval(() => {
      setOut((cur) => {
        let i = 0;
        while (i < cur.length && cur[i] === target[i]) i++;
        if (i < cur.length) return cur.slice(0, Math.max(i, cur.length - 3));
        if (cur.length < target.length) return target.slice(0, cur.length + 2);
        clearInterval(id);
        return cur;
      });
    }, 16);
    return () => clearInterval(id);
  }, [target]);
  return out;
}

export const SLANT = "-skew-x-[14deg] rounded-[9px] shadow-none";
const ACTION = `${SLANT} h-12 px-5`;
const GLASS = "bg-white/[0.05] ring-white/12 hover:bg-white/12";

export function Upright({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex skew-x-[14deg] items-center gap-2.5">{children}</span>;
}

export function Cta({ ref }: { ref?: Ref<HTMLElement> }) {
  const { t } = useTranslation();
  const [picked, setPicked] = useState<string[]>(["software"]);
  const lines = SERVICES.filter((k) => picked.includes(k)).map((k) => `— ${t(`services.${k}.title`)}`);
  const message = [t("cta.greeting"), ...lines].join("\n");
  const typed = useTyped(message);

  const copy = () => {
    navigator.clipboard?.writeText(message).then(
      () => toast(t("cta.copied")),
      () => {},
    );
  };

  const mail = `mailto:${contact.email}?subject=${encodeURIComponent(`${t("cta.subject")} · DEFEAT`)}&body=${encodeURIComponent(message)}`;

  return (
    <section id="contact" ref={ref} className="relative z-10 px-5 pt-44 pb-28 sm:pt-56">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(130%_60%_at_50%_62%,rgb(0_0_0/0.92),rgb(0_0_0/0.55)_60%,transparent_92%)]"
      />
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.12fr] lg:gap-16">
        <div className="reveal">
          <h2 className="text-[2.1rem] leading-[1.08] font-semibold tracking-tight text-balance text-white sm:text-5xl lg:text-[3.6rem]">
            <Branded text={t("cta.title")} className="inline-block h-[0.72em] w-auto align-baseline text-white" />
          </h2>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-pretty text-white/55 sm:text-base">{t("cta.desc")}</p>
          <a
            href={`tel:${contact.tel}`}
            className={`${FOCUS} group mt-10 inline-flex items-center gap-4 rounded-md text-white/45 transition-colors hover:text-white`}
          >
            <span className="grid size-11 -skew-x-[14deg] place-items-center rounded-[9px] ring-1 ring-white/15 transition-colors group-hover:bg-white group-hover:text-black">
              <PhoneIcon className="size-[18px] skew-x-[14deg]" />
            </span>
            <span className="flex flex-col">
              <span className="text-xs">{t("contact.phone")}</span>
              <span className="text-lg font-semibold tracking-tight text-white tabular-nums">{contact.phone}</span>
            </span>
          </a>
        </div>

        <Card className="reveal relative gap-0 overflow-visible rounded-[28px] bg-[#0b0b0b]/90 p-2 ring-white/12 backdrop-blur-xl">
          <div className="px-4 pt-4 pb-5 sm:px-5">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-sm font-medium text-white">{t("cta.pick")}</h3>
              <span aria-hidden className="text-xs text-white/35 tabular-nums">
                {picked.length}/{SERVICES.length}
              </span>
            </div>
            <ToggleGroup type="multiple" value={picked} onValueChange={setPicked} spacing={2.5} className="mt-4 flex-wrap">
              {SERVICES.map((k) => (
                <ToggleGroupItem
                  key={k}
                  value={k}
                  className={`${SLANT} h-auto px-3.5 py-2 text-[13px] duration-300 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black ${picked.includes(k) ? "bg-white text-black hover:bg-white hover:text-black aria-pressed:bg-white data-[state=on]:bg-white" : "bg-white/[0.04] text-white/60 ring-1 ring-white/12 hover:bg-white/[0.04] hover:text-white"}`}
                >
                  <Upright>{t(`services.${k}.title`)}</Upright>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className="relative overflow-hidden rounded-[22px] bg-[radial-gradient(120%_100%_at_100%_0%,rgb(255_255_255/0.07),transparent_60%)] px-4 pt-5 pb-4 ring-1 ring-white/8 sm:px-5">
            <div aria-hidden className="flex items-center gap-2 text-[11px] text-white/35">
              <span className="size-1.5 rounded-full bg-white/60 shadow-[0_0_8px_#fff]" />
              DEFEAT
              <span className="ml-auto tabular-nums">{contact.email}</span>
            </div>
            <div className="mt-4 flex min-h-[6.5rem] items-end justify-end">
              <p className="max-w-[92%] rounded-[18px] rounded-br-[5px] bg-white px-4 py-3 text-[14px] leading-relaxed whitespace-pre-line text-black shadow-[0_10px_40px_-10px_rgb(255_255_255/0.35)]">
                <span className="sr-only">{message}</span>
                <span aria-hidden>
                  {typed}
                  <span className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[3px] animate-[caret_1s_steps(1)_infinite] bg-black motion-reduce:animate-none" />
                </span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 p-2 pt-3 sm:grid-cols-[1.3fr_1fr_1fr]">
            <Button asChild variant="brand" className={`${ACTION} col-span-2 hover:bg-white/85 sm:col-span-1`}>
              <a href={mail}>
                <Upright>
                  <MailIcon className="size-[18px]" />
                  {t("contact.email")}
                </Upright>
              </a>
            </Button>
            <Button asChild variant="brand-outline" className={`${ACTION} ${GLASS}`}>
              <a href={contact.zalo} target="_blank" rel="noopener" onClick={copy}>
                <Upright>
                  <ZaloIcon className="size-[18px]" />
                  Zalo
                </Upright>
              </a>
            </Button>
            <Button asChild variant="brand-outline" className={`${ACTION} ${GLASS}`}>
              <a href={contact.telegram} target="_blank" rel="noopener" onClick={copy}>
                <Upright>
                  <TelegramIcon className="size-[18px]" />
                  Telegram
                </Upright>
              </a>
            </Button>
          </div>
        </Card>
      </div>
    </section>
  );
}

function GlyphMark({ pointer }: { pointer: React.RefObject<{ x: number; y: number }> }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const still = reduced();
    let cells: { x: number; y: number; c: string; next: number; a: number; k: string }[] = [];
    let size = 0;
    let raf = 0;
    let visible = false;
    const shapes = WORDMARK_PATHS.map(({ d }) => new Path2D(d));

    const build = () => {
      const w = el.clientWidth;
      if (!w) return;
      const h = (w * 279) / 1354;
      const dpr = Math.min(devicePixelRatio, 2);
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = Math.max(5, Math.round(w / 180));
      const probe = new OffscreenCanvas(Math.ceil(w), Math.ceil(h));
      const p = probe.getContext("2d")!;
      p.scale(w / 1354, h / 279);
      for (const s of shapes) p.fill(s);
      const data = p.getImageData(0, 0, probe.width, probe.height).data;
      cells = [];
      for (let y = size / 2; y < h; y += size)
        for (let x = size / 2; x < w; x += size)
          if (data[((y | 0) * probe.width + (x | 0)) * 4 + 3] > 128)
            cells.push({
              x,
              y,
              c: GLYPHS[(Math.random() * GLYPHS.length) | 0],
              next: Math.random() * 2000,
              a: 0.35 + Math.random() * 0.3,
              k: "",
            });
      ctx.font = `600 ${size * 1.05}px ${getComputedStyle(el).fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
    };

    let drawn = -1e9;
    const draw = (now: number) => {
      if (!still && visible) raf = requestAnimationFrame(draw);
      if (!still && visible && now - drawn < 33) return;
      drawn = now;
      const { x: px, y: py } = pointer.current;
      const r = el.getBoundingClientRect();
      const mx = px - r.left;
      const my = py - r.top;
      const reach = Math.max(140, r.width * 0.12);
      const boost = r.width < 640 ? 1.5 : 1;
      for (const cell of cells) {
        const d = Math.hypot(cell.x - mx, cell.y - my);
        const near = still ? 0 : Math.max(0, 1 - d / reach);
        if (!still && now > cell.next) {
          const set = near > 0.35 ? DENSE : GLYPHS;
          cell.c = set[(Math.random() * set.length) | 0];
          cell.next = now + (near > 0.6 ? 1400 : 600 + Math.random() * 3400);
          cell.a = 0.35 + Math.random() * 0.3;
        }
        const a = Math.round(Math.min(1, cell.a * boost + near * near * 0.95) * 20) / 20;
        const k = cell.c + a;
        if (k === cell.k) continue;
        cell.k = k;
        ctx.clearRect(cell.x - size / 2, cell.y - size / 2, size, size);
        ctx.globalAlpha = a;
        ctx.fillStyle = near > 0.5 ? "#fff" : "#d4d4d4";
        ctx.fillText(cell.c, cell.x, cell.y);
      }
      ctx.globalAlpha = 1;
    };

    build();
    draw(0);
    const ro = new ResizeObserver(() => {
      build();
      if (still || !visible) draw(0);
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !still) raf = requestAnimationFrame(draw);
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [pointer]);

  return (
    <div className="relative">
      <svg viewBox="0 0 1354 279" aria-hidden className="absolute inset-0 size-full fill-white/[0.06]">
        {WORDMARK_PATHS.map(({ d }) => (
          <path key={d} d={d} />
        ))}
      </svg>
      <canvas ref={canvas} aria-hidden className="relative block aspect-[1354/279] w-full" />
    </div>
  );
}

const PINS = [
  { at: 11, key: "zalo" },
  { at: 28.4, key: "telegram" },
  { at: 41.4, key: "news" },
  { at: 55.4, key: "github" },
  { at: 72.7, key: "email" },
  { at: 87.9, key: "top" },
] as const;

export function SiteFooter() {
  const { t } = useTranslation();
  const pointer = useRef({ x: -9999, y: -9999 });
  const links = {
    zalo: { label: t("contact.zalo"), value: contact.phone, href: contact.zalo, Icon: ZaloIcon },
    telegram: { label: t("contact.telegram"), value: contact.telegramHandle, href: contact.telegram, Icon: TelegramIcon },
    news: { label: "Telegram Channel", value: `@${contact.news.split("/").pop()}`, href: contact.news, Icon: TelegramIcon },
    github: { label: "GitHub", value: contact.github.split("/").pop(), href: contact.github, Icon: GithubIcon },
    email: { label: t("contact.email"), value: contact.email, href: `mailto:${contact.email}`, Icon: MailIcon },
    top: { label: host(site.url), value: t("footer.top"), href: "#", Icon: ArrowIcon },
  };

  return (
    <footer
      onPointerMove={(e) => (pointer.current = { x: e.clientX, y: e.clientY })}
      onPointerLeave={() => (pointer.current = { x: -9999, y: -9999 })}
      className="relative z-10 overflow-hidden bg-black pt-24"
    >
      <Separator className="absolute inset-x-0 top-0 bg-transparent bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.18),transparent)]" />
      <p className="mx-auto max-w-6xl px-5 text-xl leading-[1.45] font-medium tracking-tight text-balance text-white/40 sm:text-[1.7rem]">
        <Branded text={t("footer.about")} className="inline-block h-[0.7em] w-auto align-baseline text-white" />
      </p>

      <nav aria-label={t("footer.connect")} className="relative mx-auto mt-16 max-w-[1600px] px-3 sm:mt-24">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 px-2 pb-10 lg:relative lg:block lg:h-28 lg:p-0">
          {PINS.map(({ at, key }) => {
            const { label, value, href, Icon } = links[key];
            const external = href.startsWith("http");
            return (
              <li key={key} className="lg:absolute lg:bottom-0 lg:left-(--at) lg:h-28" style={{ "--at": `${at}%` } as React.CSSProperties}>
                <a
                  href={href}
                  {...(external && { target: "_blank", rel: "noopener" })}
                  className={`${FOCUS} group flex h-full flex-col rounded-sm lg:pl-3`}
                >
                  <span className="flex items-center gap-1.5 text-[11px] text-white/35 transition-colors group-hover:text-white/70">
                    <Icon className={`size-3.5 ${key === "top" ? "-rotate-45" : ""}`} />
                    {label}
                  </span>
                  <span className="mt-1 text-sm font-semibold text-white/80 tabular-nums transition-colors group-hover:text-white">
                    {value}
                  </span>
                  <span aria-hidden className="relative mt-3 hidden flex-1 lg:block">
                    <span className="absolute inset-y-0 -left-3 w-px bg-white/15 transition-colors group-hover:bg-white" />
                    <span className="absolute -bottom-1 -left-[15px] size-[7px] -skew-x-[14deg] bg-white/40 transition-colors group-hover:bg-white group-hover:shadow-[0_0_10px_#fff]" />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        <div className="-mb-[2.2vw] pt-2">
          <GlyphMark pointer={pointer} />
        </div>
      </nav>
    </footer>
  );
}
