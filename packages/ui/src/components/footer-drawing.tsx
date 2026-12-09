import { MARK_PATHS } from "@defeat/ui/components/brand";
import type { CSSProperties } from "react";

const mix = (p: number) => `color-mix(in oklab, var(--color-fd-foreground) ${p}%, transparent)`;

const VARS = {
  "--fp-dash": mix(12),
  "--fp-solid": mix(20),
  "--fp-guide": mix(16),
  "--fp-circle": mix(45),
  "--fp-measure": mix(40),
  "--fp-key-stroke": mix(22),
  "--fp-mark": mix(7),
  "--fp-mark-2": mix(11),
  "--fp-plus": "var(--color-fd-foreground)",
  "--fp-label": "var(--color-fd-muted-foreground)",
  "--fp-key-fill": "var(--color-fd-card)",
  "--fp-accent": "var(--color-fd-foreground)",
} as CSSProperties;

const MONO = { fontFamily: "var(--font-mono, ui-monospace, monospace)", fontSize: 13 };
const COLS = Array.from({ length: 23 }, (_, i) => 16 + i * 64).filter((x) => x !== 528 && x !== 784);
const ROWS = [48, 176, 240, 304, 432];
const BAR_EDGES = [126.57, 161.98, 190.41, 225.82, 254.05, 289.46, 317.89, 353.31];

export function FooterDrawing() {
  return (
    <div
      aria-hidden
      style={VARS}
      className="@container/drawing relative h-120 overflow-hidden border-t bg-fd-background select-none max-md:h-97.5 print:hidden"
    >
      <svg className="absolute inset-0 hidden size-full min-[1022px]:block" fill="none">
        <defs>
          <pattern id="fp-grid" width="64" height="480" x="50%" patternUnits="userSpaceOnUse">
            <line x1="0" x2="0" y1="-2" y2="482" stroke="var(--fp-dash)" strokeDasharray="4 4" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="480" fill="url(#fp-grid)" />
        {ROWS.map((y) => (
          <line key={y} x1="0" x2="100%" y1={y} y2={y} stroke="var(--fp-dash)" strokeDasharray="4 4" strokeWidth="0.5" />
        ))}
        <line x1="0" x2="100%" y1="112" y2="112" stroke="var(--fp-solid)" strokeWidth="0.5" />
        <line x1="0" x2="100%" y1="368" y2="368" stroke="var(--fp-solid)" strokeWidth="0.5" />
      </svg>

      <svg
        viewBox="0 0 1440 480"
        fill="none"
        className="absolute top-0 left-[calc(50%-41rem)] h-120 w-360 bg-fd-background max-md:left-[calc(50%-33.3125rem)] max-md:h-97.5 max-md:w-292.5"
      >
        <g stroke="var(--fp-dash)" strokeDasharray="4 4" strokeWidth="0.5">
          <path d={COLS.map((x) => `M${x} -2V482`).join("")} />
          <path d={ROWS.map((y) => `M-2 ${y}H1442`).join("")} />
        </g>
        <path d="M528 0V480M784 0V480M0 112H1440M0 368H1440" stroke="var(--fp-solid)" strokeWidth="0.5" />

        <g transform="translate(528 112) scale(0.512)">
          {MARK_PATHS.map((d, i) => (
            <path key={d} d={d} fill={i === 0 ? "var(--fp-mark-2)" : "var(--fp-mark)"} />
          ))}
        </g>

        <path d={BAR_EDGES.map((y) => `M528 ${y}H784`).join("")} stroke="var(--fp-guide)" strokeDasharray="4 3.04" strokeWidth="0.5" />

        <circle cx="670.85" cy="239.93" r="112.89" stroke="var(--fp-circle)" strokeDasharray="4 3" strokeWidth="0.75" />
        <circle cx="670.85" cy="239.93" r="74.02" stroke="var(--fp-circle)" strokeDasharray="4 3" strokeWidth="0.75" />
        <circle cx="646.14" cy="144.27" r="17.7" stroke="var(--fp-circle)" strokeDasharray="3 2.5" strokeWidth="0.75" />
        <path d="M665.85 239.93H675.85M670.85 234.93V244.93" stroke="var(--fp-plus)" strokeWidth="0.75" />
        <path d="M641.14 144.27H651.14M646.14 139.27V149.27" stroke="var(--fp-plus)" strokeWidth="0.75" />

        <line x1="678.85" x2="783.74" y1="239.93" y2="239.93" stroke="var(--fp-accent)" />
        <circle cx="783.74" cy="239.93" r="2.25" fill="var(--fp-accent)" />
        <line x1="783.74" x2="808" y1="239.93" y2="239.93" stroke="var(--fp-accent)" strokeDasharray="2 2" strokeWidth="0.75" />
        <text x="816" y="244.43" fill="var(--fp-accent)" style={MONO}>
          r 220.5
        </text>

        <line x1="529" x2="783" y1="392" y2="392" stroke="var(--fp-measure)" strokeWidth="0.75" />
        <path d="M528 392l7 -3.5v7zM784 392l-7 -3.5v7z" fill="var(--fp-measure)" />
        <text x="656" y="416" textAnchor="middle" fill="var(--fp-label)" style={MONO}>
          500
        </text>

        <g className="@max-[21.25rem]/drawing:hidden">
          <line x1="504" x2="504" y1="113" y2="367" stroke="var(--fp-measure)" strokeWidth="0.75" />
          <path d="M504 112l-3.5 7h7zM504 368l-3.5 -7h7z" fill="var(--fp-measure)" />
          <text x="490" y="244.5" textAnchor="end" fill="var(--fp-label)" style={MONO}>
            500
          </text>
        </g>

        <g className="@max-[24.25rem]/drawing:hidden">
          <path d="M633.62 131.75l-22 -22h-26" stroke="var(--fp-measure)" strokeWidth="0.75" />
          <circle cx="633.62" cy="131.75" r="2" fill="var(--fp-measure)" />
          <text x="577.62" y="114.25" textAnchor="end" fill="var(--fp-label)" style={MONO}>
            r 34.6
          </text>
        </g>

        <g className="@max-[34rem]/drawing:hidden">
          <rect x="324" y="276" width="24" height="24" rx="6" fill="var(--fp-key-fill)" stroke="var(--fp-key-stroke)" strokeWidth="0.75" />
          <path d="M331 288H341" stroke="var(--fp-circle)" strokeLinecap="round" strokeWidth="4" />
          <text x="358" y="292.5" fill="var(--fp-label)" style={MONO}>
            Nét 69.2
          </text>
          <rect x="324" y="316" width="24" height="24" rx="6" fill="var(--fp-key-fill)" stroke="var(--fp-key-stroke)" strokeWidth="0.75" />
          <path d="M331 324.5H341M331 331.5H341" stroke="var(--fp-circle)" strokeLinecap="round" strokeWidth="1.25" />
          <text x="358" y="332.5" fill="var(--fp-label)" style={MONO}>
            Khe 55.5
          </text>
        </g>

        <g className="@max-[82.75rem]/drawing:hidden">
          <text x="1104" y="128" fill="var(--fp-label)" style={MONO}>
            Tỉ lệ 1 : 1.95
          </text>
          <text x="1104" y="148" fill="var(--fp-label)" style={MONO}>
            Khung 500 × 500
          </text>
          <text x="1104" y="168" fill="var(--fp-label)" style={MONO}>
            Cung r 220.5 / 144.6
          </text>
        </g>
      </svg>
    </div>
  );
}
