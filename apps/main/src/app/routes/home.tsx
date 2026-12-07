import { useRef, useState } from "react";
import { SiteHeader } from "~/components/site-header";
import { pageMeta } from "~/config/site";
import { Hero } from "~/features/hero/hero";
import { Commit, Stack } from "~/features/home/commit";
import { Cta, SiteFooter } from "~/features/home/cta";
import { Process, Services } from "~/features/home/sections";
import { LogoIntro } from "~/features/intro/logo-intro";
import { LightGrid } from "~/features/light-grid/light-grid";

export const meta = () => pageMeta();

export default function Home() {
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(false);
  const logoRef = useRef<SVGSVGElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLElement>(null);

  return (
    <>
      <LightGrid running={revealed} mark={false} edge={heroRef} rise={ctaRef} />
      <main>
        <div ref={heroRef}>
          <Hero ready={done} />
        </div>
        <Services />
        <Process />
        <Commit />
        <Stack />
        <Cta ref={ctaRef} />
      </main>
      <SiteFooter />
      <SiteHeader logoRef={logoRef} ready={done} />
      {!done && <LogoIntro target={logoRef} onReveal={() => setRevealed(true)} onDone={() => setDone(true)} />}
    </>
  );
}
