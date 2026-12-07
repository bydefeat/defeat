import { useRef } from "react";
import { pageMeta } from "~/config/site";
import { Hero } from "~/features/hero/hero";
import { Commit, Stack } from "~/features/home/commit";
import { Cta } from "~/features/home/cta";
import { Process, Services } from "~/features/home/sections";
import { useIntro } from "~/features/intro/logo-intro";
import { LightGrid } from "~/features/light-grid/light-grid";

export const meta = () => pageMeta();

export default function Home() {
  const { revealed, done } = useIntro();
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
    </>
  );
}
