import { useSyncExternalStore } from "react";
import GhostFibers from "@defeat/ui/components/ghost-fibers";

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};

const isDark = () => document.documentElement.classList.contains("dark");

const TONES = {
  dark: { glowColor: "#d4d4d4", secondaryColor: "#737373", lineColor: "#fafafa", glow: 0.6, brightness: 0.85, lightMode: false },
  light: { glowColor: "#404040", secondaryColor: "#a3a3a3", lineColor: "#171717", glow: 0.6, brightness: 0.75, lightMode: true },
};

export function HeroFibers() {
  const dark = useSyncExternalStore(subscribe, isDark, () => true);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <GhostFibers {...TONES[dark ? "dark" : "light"]} mouseInteraction={false} className="pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_40%_at_50%_50%,var(--color-fd-background)_0%,transparent_100%)] opacity-80" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-fd-background to-transparent" />
    </div>
  );
}
