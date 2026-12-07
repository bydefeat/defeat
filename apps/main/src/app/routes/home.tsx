import { useEffect, useRef, useState } from "react";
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

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const live = new Set<SVGSVGElement>();
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 32 || document.documentElement.hasAttribute("data-hold")) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      for (const svg of live) svg.setCurrentTime(svg.getCurrentTime() + dt);
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          target.toggleAttribute("data-idle", !isIntersecting);
          if (reduced) continue;
          for (const svg of target.querySelectorAll("svg")) {
            if (!svg.querySelector("animate, animateTransform, animateMotion, set")) continue;
            svg.pauseAnimations();
            if (isIntersecting) live.add(svg);
            else live.delete(svg);
          }
        }
      },
      { rootMargin: "200px 0px" },
    );
    for (const el of document.querySelectorAll("main > *, body footer")) io.observe(el);
    if (!reduced) raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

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
