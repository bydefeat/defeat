import { Button } from "@defeat/ui/components/button";
import { Card } from "@defeat/ui/components/card";
import { ToggleGroup, ToggleGroupItem } from "@defeat/ui/components/toggle-group";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Branded } from "@defeat/ui/components/brand";
import { MailIcon, PhoneIcon, TelegramIcon, ZaloIcon } from "~/components/icons";
import { toast } from "sonner";
import { contact } from "~/config/site";
import { FOCUS } from "~/features/hero/hero";

const SERVICES = ["software", "web", "mobile", "team", "source", "cloud"] as const;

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

export function Cta() {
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
    <section id="contact" className="relative z-10 px-5 pt-32 pb-28 sm:pt-40">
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
