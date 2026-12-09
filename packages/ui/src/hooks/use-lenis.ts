import Lenis, { type LenisOptions } from "lenis";
import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

let current: Lenis | null = null;

export function scrollToId(id: string, offset = 0) {
  const el = document.getElementById(id);
  if (!el) return false;
  if (current) {
    current.resize();
    current.scrollTo(el, { offset, duration: 1.2 });
  } else el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  history.replaceState(null, "", `#${id}`);
  return true;
}

export function useLenis(options?: LenisOptions) {
  const lenis = useRef<Lenis | null>(null);
  const { key } = useLocation();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lenis.current = current = new Lenis({ autoRaf: true, anchors: { offset: -96 }, ...options });
    return () => {
      lenis.current?.destroy();
      lenis.current = current = null;
    };
  }, []);

  useEffect(() => {
    lenis.current?.scrollTo(window.scrollY, { immediate: true, force: true });
  }, [key]);
}
