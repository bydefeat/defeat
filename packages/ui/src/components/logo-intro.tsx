import { type RefObject, useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { MARK_PATHS, MARK_VIEWBOX } from "./brand";

const EASE_DRAW = "cubic-bezier(.65,0,.35,1)";
const EASE_FLY = "cubic-bezier(.7,0,.2,1)";

type Props = {
  target: RefObject<SVGSVGElement | null>;
  onReveal?: () => void;
  onDone: () => void;
  size?: () => number;
  className?: string;
};

const defaultSize = () => Math.min(innerWidth * 0.42, innerHeight * 0.36, 360);

export function LogoIntro({ target, onReveal = () => {}, onDone, size = defaultSize, className }: Props) {
  const overlay = useRef<HTMLDivElement>(null);
  const flyer = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onReveal();
      onDone();
      return;
    }
    setBox(size());
  }, []);

  useEffect(() => {
    if (!box) return;
    const anims: Animation[] = [];
    const run = (el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions) => {
      const a = el.animate(frames, { fill: "forwards", ...opts });
      anims.push(a);
      return a.finished;
    };
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      onReveal();
      onDone();
    };

    (async () => {
      const paths = [...flyer.current!.querySelectorAll("path")];
      await Promise.all(
        paths.map((p, i) =>
          run(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: i * 140, easing: EASE_DRAW }),
        ),
      );
      await Promise.all(paths.map((p) => run(p, [{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 350, easing: "ease-out" })));
      await new Promise((r) => setTimeout(r, 250));

      const from = flyer.current!.getBoundingClientRect();
      const to = target.current!.getBoundingClientRect();
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      onReveal();
      void run(overlay.current!, [{ backgroundColor: "var(--background)" }, { backgroundColor: "transparent" }], {
        duration: 700,
        easing: "ease-out",
      });
      await run(flyer.current!, [{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${to.width / from.width})` }], {
        duration: 900,
        easing: EASE_FLY,
      });
      finish();
    })().catch(() => {});

    const skip = () => {
      anims.forEach((a) => a.cancel());
      finish();
    };
    addEventListener("pointerdown", skip);
    addEventListener("keydown", skip);
    return () => {
      removeEventListener("pointerdown", skip);
      removeEventListener("keydown", skip);
      anims.forEach((a) => a.cancel());
    };
  }, [box]);

  return (
    <div ref={overlay} className={cn("fixed inset-0 z-30 bg-background", className)} aria-hidden>
      {box > 0 && (
        <div className="absolute top-1/2 left-1/2 -translate-1/2" style={{ width: box, height: box }}>
          <svg
            ref={flyer}
            viewBox={MARK_VIEWBOX}
            className="absolute left-0 overflow-visible"
            style={{ top: (box * 28.45) / 500, width: (box * 499.5) / 500, height: (box * 442.85) / 500, transformOrigin: "center" }}
          >
            {MARK_PATHS.map((d) => (
              <path
                key={d}
                d={d}
                fill="currentColor"
                fillOpacity={0}
                stroke="currentColor"
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1}
              />
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}
