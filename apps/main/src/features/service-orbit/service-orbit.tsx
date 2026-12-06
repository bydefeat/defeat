import { Cloud, Code, Globe, Package, Smartphone, Users, type LucideIcon } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

const SERVICES: { key: "software" | "web" | "mobile" | "team" | "source" | "cloud"; icon: LucideIcon }[] = [
  { key: "software", icon: Code },
  { key: "web", icon: Globe },
  { key: "mobile", icon: Smartphone },
  { key: "team", icon: Users },
  { key: "source", icon: Package },
  { key: "cloud", icon: Cloud },
];

const SPIN = "animate-[spin_90s_linear_infinite] motion-reduce:animate-none";
const SPIN_BACK = "animate-[spin_90s_linear_infinite_reverse] motion-reduce:animate-none";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-white/60";

export function ServiceOrbit({ ready = true }: { ready?: boolean }) {
  const { t } = useTranslation();
  const [active, setActive] = useState<number | null>(null);
  const paused = active !== null ? "[animation-play-state:paused]" : "";
  const current = active !== null ? SERVICES[active] : null;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-10 grid place-items-center transition-[opacity,scale] duration-1000 ease-out motion-reduce:transition-none ${ready ? "scale-100 opacity-100" : "scale-90 opacity-0"}`}
      style={{ "--r": "min(34vmin, 260px)" } as CSSProperties}
      onMouseLeave={() => setActive(null)}
    >
      <div className="relative size-[calc(var(--r)*2)]">
        <div className="absolute inset-0 rounded-full border border-dashed border-white/10" />

        <div className={`absolute inset-0 ${SPIN} ${paused}`}>
          {SERVICES.map(({ key, icon: Icon }, i) => {
            const angle = (360 / SERVICES.length) * i - 90;
            const on = active === i;
            return (
              <div
                key={key}
                className="absolute top-1/2 left-1/2 size-0"
                style={{ transform: `rotate(${angle}deg) translateX(var(--r)) rotate(${-angle}deg)` }}
              >
                <div className={`w-max -translate-1/2 ${SPIN_BACK} ${paused}`}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    onClick={() => setActive(on ? null : i)}
                    aria-pressed={on}
                    className={`${FOCUS} pointer-events-auto flex items-center gap-2 rounded-full py-2 pr-3.5 pl-2.5 text-sm font-medium whitespace-nowrap ring-1 backdrop-blur-xl transition-colors ${on ? "bg-white text-black ring-white" : "bg-black/60 text-white/80 ring-white/15 hover:text-white"}`}
                  >
                    <Icon className="size-4" />
                    {t(`services.${key}.label`)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <Link
          to="/contact"
          className={`${FOCUS} pointer-events-auto absolute top-1/2 left-1/2 flex size-[calc(var(--r)*1.15)] -translate-1/2 flex-col items-center justify-center rounded-full bg-black/70 p-6 text-center ring-1 ring-white/15 backdrop-blur-xl transition-colors hover:bg-black/80 hover:ring-white/30`}
        >
          <span className="absolute inset-0 animate-ping rounded-full ring-1 ring-white/10 [animation-duration:3s] motion-reduce:hidden" />
          {current ? (
            <span key={current.key} className="flex animate-in flex-col items-center gap-2 fade-in duration-300">
              <span className="text-base leading-snug font-semibold text-white sm:text-lg">{t(`services.${current.key}.title`)}</span>
              <span className="text-xs leading-relaxed text-white/60 sm:text-sm">{t(`services.${current.key}.desc`)}</span>
            </span>
          ) : (
            <span className="animate-in text-lg font-semibold text-white fade-in duration-300 sm:text-xl">{t("cta.quote")}</span>
          )}
        </Link>
      </div>
    </div>
  );
}
