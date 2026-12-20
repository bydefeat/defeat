import { type RefObject, useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";
import { MARK_PATHS, MARK_VIEWBOX } from "./brand";

const EASE_DRAW = "cubic-bezier(.65,0,.35,1)";
const EASE_FLY = "cubic-bezier(.7,0,.2,1)";

const CX = 249.75;
const CY = 249.87;
const DEPTH = 52;
const LAYERS = 52;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function pose(p: number, dy = 0) {
  const s = 1.15 - 0.15 * p;
  const k = 0.62 + 0.38 * p;
  const rot = 45 * (1 - p);
  return `translate(0 ${dy}) translate(${CX} ${CY}) scale(${s} ${s * k}) rotate(${rot}) translate(${-CX} ${-CY})`;
}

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
  const hatchId = useId();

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
    let stopped = false;
    let raf = 0;
    const run = (el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions) => {
      const a = el.animate(frames, { fill: "forwards", ...opts });
      anims.push(a);
      return a.finished;
    };
    const tween = (duration: number, step: (t: number) => void) =>
      new Promise<void>((resolve, reject) => {
        const t0 = performance.now();
        const tick = (now: number) => {
          if (stopped) return reject(new Error("stopped"));
          const t = Math.min((now - t0) / duration, 1);
          step(t);
          if (t < 1) raf = requestAnimationFrame(tick);
          else resolve();
        };
        raf = requestAnimationFrame(tick);
      });
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      onReveal();
      onDone();
    };

    const svg = flyer.current!;
    const faces = [...svg.querySelectorAll<SVGPathElement>("[data-face]")];
    const hatches = [...svg.querySelectorAll<SVGPathElement>("[data-hatch]")];
    const layers = [...svg.querySelectorAll<SVGPathElement>("[data-i]")];
    const solid = svg.querySelector<SVGGElement>("[data-solid]")!;
    const setPose = (p: number, depth: number) => {
      const top = pose(p);
      for (const el of [...faces, ...hatches]) el.setAttribute("transform", top);
      for (const el of layers) el.setAttribute("transform", pose(p, (depth * Number(el.dataset.i)) / LAYERS));
    };

    (async () => {
      await Promise.all(
        faces.map((p, i) =>
          run(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: i * 140, easing: EASE_DRAW }),
        ),
      );
      solid.style.opacity = "1";
      await tween(650, (t) => {
        const e = easeInOut(t);
        setPose(0, DEPTH * e);
        for (const h of hatches) h.style.opacity = String(e);
      });
      await new Promise((r) => setTimeout(r, 350));
      await tween(1000, (t) => {
        const e = easeInOut(t);
        setPose(e, DEPTH * (1 - e));
        for (const h of hatches) h.style.opacity = String(1 - e);
      });
      solid.style.opacity = "0";
      await Promise.all(
        faces.map((p) => run(p, [{ fill: "var(--background)" }, { fill: "currentColor" }], { duration: 350, easing: "ease-out" })),
      );
      await new Promise((r) => setTimeout(r, 250));

      const goal = target.current;
      if (!goal) {
        onReveal();
        await run(overlay.current!, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: "ease-out" });
        return finish();
      }
      const from = svg.getBoundingClientRect();
      const to = goal.getBoundingClientRect();
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      onReveal();
      void run(overlay.current!, [{ backgroundColor: "var(--background)" }, { backgroundColor: "transparent" }], {
        duration: 700,
        easing: "ease-out",
      });
      await run(svg, [{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${to.width / from.width})` }], {
        duration: 900,
        easing: EASE_FLY,
      });
      finish();
    })().catch(() => {});

    const skip = () => {
      stopped = true;
      anims.forEach((a) => a.cancel());
      finish();
    };
    addEventListener("pointerdown", skip);
    addEventListener("keydown", skip);
    return () => {
      removeEventListener("pointerdown", skip);
      removeEventListener("keydown", skip);
      stopped = true;
      cancelAnimationFrame(raf);
      anims.forEach((a) => a.cancel());
    };
  }, [box]);

  const iso = pose(0);
  const depths = Array.from({ length: LAYERS + 1 }, (_, i) => i);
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
            <defs>
              <pattern id={hatchId} width={9} height={9} patternUnits="userSpaceOnUse">
                <line x1={0} y1={0} x2={0} y2={9} stroke="currentColor" strokeWidth={1.6} />
              </pattern>
            </defs>
            <g data-solid style={{ opacity: 0 }}>
              {MARK_PATHS.map((d) => (
                <g key={d}>
                  {depths.map((i) => (
                    <path
                      key={`s${i}`}
                      d={d}
                      data-i={i}
                      transform={iso}
                      fill="currentColor"
                      stroke="currentColor"
                      strokeWidth={3}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                  {depths.map((i) => (
                    <path
                      key={`b${i}`}
                      d={d}
                      data-i={i}
                      transform={iso}
                      strokeWidth={1}
                      vectorEffect="non-scaling-stroke"
                      style={{ fill: "var(--background)", stroke: "var(--background)" }}
                    />
                  ))}
                </g>
              ))}
            </g>
            {MARK_PATHS.map((d) => (
              <path
                key={d}
                d={d}
                data-face
                transform={iso}
                style={{ fill: "var(--background)" }}
                fillOpacity={1}
                stroke="currentColor"
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1}
              />
            ))}
            {MARK_PATHS.map((d) => (
              <path key={`h${d}`} d={d} data-hatch transform={iso} fill={`url(#${hatchId})`} style={{ opacity: 0 }} />
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}
