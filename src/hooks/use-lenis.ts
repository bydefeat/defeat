import Lenis from "lenis";
import { useEffect } from "react";

// Smooth scrolling for the whole page. Mounted once in root; skipped for reduced-motion users.
export function useLenis() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true });
    return () => lenis.destroy();
  }, []);
}
