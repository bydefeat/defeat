import { BrandMark, BrandWordmark } from "@defeat/ui/components/brand";
import { LogoIntro } from "@defeat/ui/components/logo-intro";
import { createContext, useContext, useState, type ReactNode, type RefObject } from "react";

const IntroContext = createContext(true);

const target = {
  get current() {
    return [...document.querySelectorAll<SVGSVGElement>("[data-intro-target]")].find((el) => el.getBoundingClientRect().width > 0) ?? null;
  },
} as RefObject<SVGSVGElement | null>;

export function IntroProvider({ children }: { children: ReactNode }) {
  const [done, setDone] = useState(false);
  return (
    <IntroContext value={done}>
      {children}
      {!done && <LogoIntro target={target} onDone={() => setDone(true)} className="z-60" />}
    </IntroContext>
  );
}

export function HelpLogo() {
  const done = useContext(IntroContext);
  return (
    <>
      <BrandMark data-intro-target className={`h-5 w-auto text-white ${done ? "" : "invisible"}`} />
      <span className="sr-only">DEFEAT</span>
      <BrandWordmark shown={done} className="h-3.5 w-auto overflow-visible text-white" />
      <span className="text-fd-muted-foreground">Trợ giúp</span>
    </>
  );
}
