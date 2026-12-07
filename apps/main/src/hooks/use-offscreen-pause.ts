import { useEffect } from "react";
import { useLocation } from "react-router";

// SMIL art is heavy: run visible SVGs at ~30fps by hand and freeze the ones off screen.
export function useOffscreenPause() {
  const { pathname } = useLocation();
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
  }, [pathname]);
}
