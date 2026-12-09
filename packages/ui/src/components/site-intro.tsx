import { BrandMark, BrandWordmark } from "@defeat/ui/components/brand";
import { LogoIntro } from "@defeat/ui/components/logo-intro";
import { createContext, useContext, useState, type ReactNode, type RefObject } from "react";

const IntroContext = createContext(true);

const introSize = () => Math.min(innerHeight * 0.2, innerWidth * 0.42);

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
      {!done && <LogoIntro target={target} size={introSize} onDone={() => setDone(true)} className="z-60" />}
    </IntroContext>
  );
}

export function SiteLogo() {
  const done = useContext(IntroContext);
  return (
    <>
      <BrandMark data-intro-target className={`h-8 w-auto text-fd-foreground ${done ? "" : "invisible"}`} />
      <span className="sr-only">DEFEAT</span>
      <BrandWordmark shown={done} className="h-8 w-auto overflow-visible text-fd-foreground" />
    </>
  );
}
