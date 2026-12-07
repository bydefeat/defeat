import Lenis from "lenis";
import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

export function useLenis() {
  const lenis = useRef<Lenis | null>(null);
  const { key } = useLocation();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lenis.current = new Lenis({ autoRaf: true, anchors: { offset: -96 } });
    return () => {
      lenis.current?.destroy();
      lenis.current = null;
    };
  }, []);

  useEffect(() => {
    lenis.current?.scrollTo(window.scrollY, { immediate: true, force: true });
  }, [key]);
}
