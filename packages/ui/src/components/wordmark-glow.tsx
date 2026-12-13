import { WORDMARK_PATHS } from "@defeat/ui/components/brand";
import { useId, useRef, type PointerEvent } from "react";

const VB = { x: 12, y: 12, w: 1330, h: 254 };
const CENTER = { x: VB.x + VB.w / 2, y: VB.y + VB.h / 2 };
const PATHS = WORDMARK_PATHS.map((p) => p.d);
const STROKE = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
const SHIFT = [
  { color: "rgb(255 0 0 / 0.4)", sign: -1 },
  { color: "rgb(0 100 255 / 0.4)", sign: 1 },
  { color: "rgb(0 255 0 / 0.2)", sign: 1 },
];

function Paths(props: Record<string, string | number | undefined>) {
  return PATHS.map((d) => <path key={d} d={d} {...props} />);
}

export function WordmarkGlow({ className }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const layer = useRef<SVGSVGElement>(null);

  const frame = useRef(0);

  function move(e: PointerEvent<HTMLDivElement>) {
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => paint(clientX, clientY));
  }

  function paint(clientX: number, clientY: number) {
    const el = svg.current;
    const fx = layer.current;
    const m = el?.getScreenCTM()?.inverse();
    if (!el || !fx || !m) return;
    const p = new DOMPoint(clientX, clientY).matrixTransform(m);
    for (const g of fx.querySelectorAll("radialGradient")) {
      g.setAttribute("cx", String(p.x));
      g.setAttribute("cy", String(p.y));
    }
    const dx = ((p.x - CENTER.x) / VB.w) * 1.6;
    const dy = ((p.y - CENTER.y) / VB.h) * 0.8;
    fx.querySelectorAll<SVGPathElement>("[data-shift]").forEach((path) => {
      const s = Number(path.dataset.shift);
      path.setAttribute("transform", `translate(${dx * s} ${dy * s})`);
    });
    fx.style.opacity = "1";
  }

  function leave() {
    cancelAnimationFrame(frame.current);
    if (layer.current) layer.current.style.opacity = "0";
  }

  const viewBox = `${VB.x} ${VB.y} ${VB.w} ${VB.h}`;

  return (
    <div aria-hidden onPointerMove={move} onPointerLeave={leave} className={`relative select-none ${className ?? ""}`}>
      <svg ref={svg} viewBox={viewBox} className="pointer-events-none block h-auto w-full" fill="none">
        <Paths fill="currentColor" fillOpacity={0.06} />
      </svg>
      <svg
        ref={layer}
        viewBox={viewBox}
        className="pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-500 ease-out motion-reduce:hidden"
        fill="none"
        style={{ overflow: "visible" }}
      >
        <defs>
          <radialGradient id={`${id}glow`} gradientUnits="userSpaceOnUse" cx={CENTER.x} cy={CENTER.y} r={245}>
            <stop offset="0%" stopColor="currentColor" />
            <stop offset="10%" stopColor="currentColor" stopOpacity={0.5} />
            <stop offset="100%" stopColor="currentColor" stopOpacity={0.04} />
          </radialGradient>
          <radialGradient id={`${id}wash`} gradientUnits="userSpaceOnUse" cx={CENTER.x} cy={CENTER.y} r={980}>
            <stop offset="0%" stopColor="currentColor" />
            <stop offset="10%" stopColor="currentColor" stopOpacity={0} />
          </radialGradient>
          <filter id={`${id}bloom`} x="-20%" y="-60%" width="140%" height="220%">
            <feGaussianBlur result="b1" stdDeviation={7} />
            <feGaussianBlur in="SourceGraphic" result="b2" stdDeviation={28} />
            <feMerge>
              <feMergeNode in="b2" />
              <feMergeNode in="b1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id={`${id}ambient`} x="-20%" y="-60%" width="140%" height="220%">
            <feGaussianBlur stdDeviation={24} />
          </filter>
          <filter id={`${id}soft`} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
          <mask id={`${id}mask`}>
            <rect x={VB.x - 420} y={VB.y - 420} width={VB.w + 840} height={VB.h + 840} fill={`url(#${id}glow)`} />
          </mask>
        </defs>
        <g filter={`url(#${id}ambient)`}>
          <Paths {...STROKE} mask={`url(#${id}mask)`} stroke="currentColor" strokeOpacity={0.4} strokeWidth={7} />
        </g>
        <g filter={`url(#${id}bloom)`}>
          <Paths {...STROKE} stroke={`url(#${id}glow)`} strokeWidth={0.7} />
          <Paths {...STROKE} stroke={`url(#${id}wash)`} strokeWidth={1.4} />
        </g>
        <g filter={`url(#${id}soft)`}>
          {SHIFT.map(({ color, sign }) => (
            <Paths key={color} {...STROKE} data-shift={sign} mask={`url(#${id}mask)`} stroke={color} strokeWidth={1.2} />
          ))}
        </g>
      </svg>
    </div>
  );
}
