import { useRef, useState } from "react";
import { SiteHeader } from "~/components/site-header";
import { pageMeta } from "~/config/site";
import { LogoIntro } from "~/features/intro/logo-intro";
import { Hero } from "~/features/hero/hero";
import { LightGrid } from "~/features/light-grid/light-grid";

export const meta = () => pageMeta();

export default function Home() {
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(false);
  const logoRef = useRef<SVGSVGElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <LightGrid running={revealed} mark={false} edge={heroRef} />
      <div ref={heroRef}>
        <Hero ready={done} />
      </div>
      <section aria-hidden className="relative z-10 h-dvh" />
      <SiteHeader logoRef={logoRef} ready={done} />
      {!done && <LogoIntro target={logoRef} onReveal={() => setRevealed(true)} onDone={() => setDone(true)} />}
    </>
  );
}
