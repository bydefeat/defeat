import { A, Art, Mark, Move } from "~/features/hero/service-art";

const W = "#fff";

function Tick({ x, y, r, dark }: { x: number; y: number; r: number; dark?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={dark ? "#000" : W} />
      <path
        d={`M${x - r * 0.42} ${y + r * 0.02}l${r * 0.3} ${r * 0.3} ${r * 0.55} -${r * 0.6}`}
        stroke={dark ? W : "#000"}
        strokeWidth={r * 0.26}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  );
}

function Avatar({ x, y, r = 8 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#1a1a1a" stroke="#000" strokeWidth="1.5" />
      <circle cx={x} cy={y - r * 0.28} r={r * 0.32} fill={W} fillOpacity="0.8" />
      <path d={`M${x - r * 0.58} ${y + r * 0.62}a${r * 0.58} ${r * 0.5} 0 0 1 ${r * 1.16} 0`} fill={W} fillOpacity="0.8" />
    </g>
  );
}

function Task({ x, y, title, tag, dim }: { x: number; y: number; title: string; tag: number; dim?: boolean }) {
  return (
    <g opacity={dim ? 0.55 : 1}>
      <rect x={x} y={y} width="90" height="30" rx="7" fill="#151515" stroke={W} strokeOpacity="0.12" />
      <text x={x + 8} y={y + 12.5} fill={W} fillOpacity="0.9" fontSize="8" fontWeight="600">
        {title}
      </text>
      <rect x={x + 8} y={y + 18} width={tag} height="5" rx="2.5" fill={W} fillOpacity="0.18" />
      <circle cx={x + 80} cy={y + 20.5} r="3.5" fill={W} fillOpacity="0.45" />
    </g>
  );
}

const TD = 7;
const COLS = [
  { x: 28, label: "To do" },
  { x: 129, label: "In progress" },
  { x: 230, label: "Done" },
];
const HOLD = [0, 0.12, 0.3, 0.5, 0.68, 0.92, 1];

export function TeamArt() {
  return (
    <Art freezeAt={3} viewBox="0 0 480 192">
      {(id) => (
        <>
          <rect x="16" y="12" width="316" height="168" rx="14" fill={`url(#panel${id})`} stroke={W} strokeOpacity="0.12" />
          <text x="28" y="34" fill={W} fontSize="10" fontWeight="700">
            Sprint board
          </text>
          {[0, 1, 2].map((i) => (
            <Avatar key={i} x={288 + i * 12} y={30} />
          ))}
          <circle cx="295" cy="23" r="2.5" fill={W}>
            <animate attributeName="opacity" values="1;.2;1" dur="1.4s" repeatCount="indefinite" />
          </circle>
          <rect x="16" y="44" width="316" height="1" fill={W} fillOpacity="0.08" />
          {COLS.map((c) => (
            <g key={c.label}>
              <circle cx={c.x + 3} cy="59" r="2.5" fill={W} fillOpacity={c.label === "Done" ? 0.9 : 0.35} />
              <text x={c.x + 10} y="62" fill={W} fillOpacity="0.55" fontSize="8" fontWeight="600">
                {c.label}
              </text>
            </g>
          ))}
          <Task x={28} y={70} title="Login UI" tag={30} />
          <Task x={28} y={106} title="Payment" tag={22} />
          <Task x={129} y={70} title="API auth" tag={26} />
          <Task x={230} y={70} title="Dashboard" tag={34} dim />
          <Task x={230} y={106} title="Push notif" tag={24} dim />
          {[
            [129, 106],
            [230, 142],
          ].map(([x, y]) => (
            <rect key={x} x={x} y={y} width="90" height="30" rx="7" fill="none" stroke={W} strokeOpacity="0.14" strokeDasharray="3 3" />
          ))}
          <g>
            <Move v={["0 0", "0 0", "101 -36", "101 -36", "202 0", "202 0", "0 0"]} t={HOLD} dur={TD} />
            <A attr="opacity" v={[1, 1, 1, 1, 1, 1, 0, 1]} t={[0, 0.12, 0.3, 0.5, 0.68, 0.92, 0.96, 1]} dur={TD} />
            <g filter={`url(#glow${id})`}>
              <rect x="28" y="142" width="90" height="30" rx="7" fill="#1d1d1d" stroke={W} strokeOpacity="0.85" />
            </g>
            <text x="36" y="154.5" fill={W} fontSize="8" fontWeight="700">
              Checkout
            </text>
            <rect x="36" y="160" width="28" height="5" rx="2.5" fill={W} fillOpacity="0.35" />
            <g opacity="0">
              <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, 0.68, 0.72, 0.92, 1]} dur={TD} />
              <Tick x={108} y={157} r={5} />
            </g>
            <g opacity="0">
              <A attr="opacity" v={[0, 1, 1, 0, 1, 1, 0, 0]} t={[0, 0.1, 0.3, 0.36, 0.48, 0.68, 0.74, 1]} dur={TD} />
              <path d="M98 160l0 14 4-4 3 6 3-1.5-3-6 5.5 0z" fill={W} stroke="#000" strokeWidth="1" strokeLinejoin="round" />
            </g>
          </g>
          <rect x="346" y="12" width="118" height="80" rx="12" fill="#101010" stroke={W} strokeOpacity="0.13" />
          <text x="358" y="31" fill={W} fontSize="9" fontWeight="700">
            Velocity
          </text>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const h = [16, 24, 20, 30, 26, 38][i];
            return (
              <rect key={i} x={358 + i * 16} width="10" rx="2" fill={W} fillOpacity={i === 5 ? 1 : 0.3}>
                <A attr="height" v={[4, h, h, 4]} t={[0, 0.2 + i * 0.04, 0.9, 1]} dur={TD} />
                <A attr="y" v={[78, 82 - h, 82 - h, 78]} t={[0, 0.2 + i * 0.04, 0.9, 1]} dur={TD} />
              </rect>
            );
          })}
          <rect x="346" y="100" width="118" height="80" rx="12" fill="#101010" stroke={W} strokeOpacity="0.13" />
          <g transform="rotate(-90 378 140)">
            <circle cx="378" cy="140" r="17" fill="none" stroke={W} strokeOpacity="0.12" strokeWidth="4" />
            <circle
              cx="378"
              cy="140"
              r="17"
              fill="none"
              stroke={W}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="106.8"
              filter={`url(#glow${id})`}
            >
              <A attr="stroke-dashoffset" v={[106.8, 106.8, 0, 0, 106.8]} t={[0, 0.1, 0.72, 0.92, 1]} dur={TD} />
            </circle>
          </g>
          <g opacity="0">
            <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, 0.72, 0.76, 0.92, 1]} dur={TD} />
            <path d="M372 140.5l4 4 8-8.5" stroke={W} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <text x="404" y="135" fill={W} fontSize="9" fontWeight="700">
            Report
          </text>
          <rect x="404" y="142" width="46" height="3" rx="1.5" fill={W} fillOpacity="0.35" />
          <rect x="404" y="150" width="32" height="3" rx="1.5" fill={W} fillOpacity="0.2" />
        </>
      )}
    </Art>
  );
}

const SRC = 7;
const CODE: [string, number][][] = [
  [
    ["import", 0.45],
    [" { app } ", 0.9],
    ["from", 0.45],
    [' "@defeat/core"', 0.7],
  ],
  [],
  [
    ["export default ", 0.45],
    ["app", 1],
    ["({", 0.7],
  ],
  [
    ["  brand: ", 0.6],
    ['"your-brand"', 0.95],
    [",", 0.6],
  ],
  [
    ["  modules: ", 0.6],
    ['["shop", "admin"]', 0.95],
    [",", 0.6],
  ],
  [
    ["  deploy: ", 0.6],
    ['"edge"', 0.95],
  ],
  [["})", 0.7]],
];

export function SourceArt() {
  return (
    <Art freezeAt={5} viewBox="0 0 320 192">
      {(id) => (
        <>
          <rect x="14" y="16" width="184" height="160" rx="12" fill="#0d0d0d" stroke={W} strokeOpacity="0.14" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={28 + i * 9} cy="29" r="2.6" fill={W} fillOpacity="0.25" />
          ))}
          <text x="62" y="32" fill={W} fillOpacity="0.7" fontSize="8" fontWeight="600">
            app.ts
          </text>
          <rect x="58" y="40" width="34" height="2" fill={W} fillOpacity="0.7" />
          <rect x="14" y="42" width="184" height="1" fill={W} fillOpacity="0.08" />
          {CODE.map((tokens, i) => {
            const y = 60 + i * 14;
            const a = 0.04 + i * 0.055;
            return (
              <g key={i}>
                <text x="30" y={y} textAnchor="end" fill={W} fillOpacity="0.2" fontSize="7">
                  {i + 1}
                </text>
                <clipPath id={`ln${i}${id}`}>
                  <rect x="38" y={y - 9} height="13">
                    <A attr="width" v={[0, 0, 150, 150, 0]} t={[0, a, a + 0.05, 0.94, 1]} dur={SRC} />
                  </rect>
                </clipPath>
                <text x="40" y={y} fontSize="7.5" fill={W} clipPath={`url(#ln${i}${id})`} style={{ whiteSpace: "pre" }}>
                  {tokens.map(([s, o], k) => (
                    <tspan key={k} fillOpacity={o}>
                      {s}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}
          <g opacity="0">
            <A attr="opacity" v={[0, 1, 0]} t={[0, 0.42, 0.94]} dur={SRC} discrete />
            <rect x="51" y="137" width="4" height="9" fill={W}>
              <animate attributeName="opacity" values="1;0" dur="0.9s" repeatCount="indefinite" calcMode="discrete" />
            </rect>
          </g>
          <path d="M202 96 H226" stroke={W} strokeOpacity="0.35" strokeDasharray="2 4" strokeLinecap="round">
            <animate attributeName="stroke-dashoffset" values="0;-12" dur="0.7s" repeatCount="indefinite" />
          </path>
          {[0, 1, 2].map((i) => (
            <rect key={i} x="-3" y="-3" width="6" height="6" rx="1.5" fill={W} opacity="0" filter={`url(#glow${id})`}>
              <animateMotion
                path="M200 96 H252"
                dur={`${SRC}s`}
                repeatCount="indefinite"
                keyPoints="0;0;1;1"
                keyTimes={`0;${0.42 + i * 0.04};${0.5 + i * 0.04};1`}
                calcMode="linear"
              />
              <A attr="opacity" v={[0, 0, 1, 0, 0]} t={[0, 0.42 + i * 0.04, 0.44 + i * 0.04, 0.5 + i * 0.04, 1]} dur={SRC} />
            </rect>
          ))}
          <circle cx="268" cy="92" r="46" fill={`url(#halo${id})`} opacity="0.5">
            <A attr="opacity" v={[0.5, 0.5, 1, 0.6, 0.5]} t={[0, 0.62, 0.66, 0.85, 1]} dur={SRC} />
          </circle>
          <ellipse cx="268" cy="140" rx="40" ry="8" fill={W} fillOpacity="0.08" filter={`url(#soft${id})`} />
          <path d="M232 72 L268 90 L268 130 L232 112 Z" fill="#0c0c0c" stroke={W} strokeOpacity="0.4" strokeLinejoin="round" />
          <path d="M304 72 L268 90 L268 130 L304 112 Z" fill="#171717" stroke={W} strokeOpacity="0.5" strokeLinejoin="round" />
          <path d="M268 90 L268 130" stroke={W} strokeOpacity="0.6" />
          <path d="M244 78 L244 112 M292 78 L292 112" stroke={W} strokeOpacity="0.12" />
          <g>
            <Move v={["0 -18", "0 -18", "0 0", "0 0", "0 -18"]} t={[0, 0.56, 0.62, 0.94, 1]} dur={SRC} />
            <path d="M268 54 L304 72 L268 90 L232 72 Z" fill={`url(#panel${id})`} stroke={W} strokeOpacity="0.8" strokeLinejoin="round" />
            <g fill={W} filter={`url(#glow${id})`} transform="translate(268 72) matrix(.75 .375 -.75 .375 0 0)">
              <Mark x={-13} y={-13} size={26} />
            </g>
          </g>
          <g opacity="0">
            <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, 0.64, 0.68, 0.94, 1]} dur={SRC} />
            <Move v={["0 6", "0 6", "0 0", "0 0", "0 0"]} t={[0, 0.64, 0.7, 0.94, 1]} dur={SRC} />
            <rect x="230" y="148" width="76" height="22" rx="11" fill="#111" stroke={W} strokeOpacity="0.45" />
            <Tick x={243} y={159} r={5} />
            <text x="253" y="162" fill={W} fontSize="8.5" fontWeight="600">
              License
            </text>
          </g>
        </>
      )}
    </Art>
  );
}

const CD = 6;
const STAGES = [
  { label: "commit", d: "M-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0M-7 0h3.5M3.5 0H7" },
  { label: "build", d: "M-5 -2.5l5-3 5 3v5l-5 3-5-3zM-5 -2.5l5 3 5-3M0 0.5v5.5" },
  { label: "test", d: "M-2.5 -6v4l-4 7h13l-4-7v-4M-3.5 -6h7" },
  { label: "deploy", d: "M0 6v-11M-4.5 -1L0 -5.5 4.5 -1M-6 6h12" },
];
const NX = [64, 156, 248, 340];
const LOGS = ["$ git push origin main", "✓ build passed", "✓ tests passed", "→ deploying to edge", "✓ deployed", "• monitoring on"];

export function CloudArt() {
  return (
    <Art freezeAt={4} viewBox="0 0 600 200">
      {(id) => (
        <>
          <rect x="16" y="16" width="372" height="168" rx="14" fill={`url(#panel${id})`} stroke={W} strokeOpacity="0.12" />
          <circle cx="34" cy="36" r="5.5" fill="none" stroke={W} strokeOpacity="0.2" strokeWidth="1.6" />
          <path d="M34 30.5a5.5 5.5 0 0 1 5.5 5.5" stroke={W} strokeWidth="1.6" strokeLinecap="round" fill="none">
            <animateTransform attributeName="transform" type="rotate" from="0 34 36" to="360 34 36" dur="1s" repeatCount="indefinite" />
          </path>
          <text x="46" y="39.5" fill={W} fontSize="10" fontWeight="700">
            deploy.yml
          </text>
          <rect x="316" y="27" width="58" height="18" rx="9" fill={W} fillOpacity="0.06" stroke={W} strokeOpacity="0.2" />
          <path d="M327 31v10M327 34a4 4 0 0 0 6 0" stroke={W} strokeOpacity="0.7" fill="none" strokeLinecap="round" />
          <circle cx="333" cy="33" r="1.6" fill={W} fillOpacity="0.7" />
          <text x="340" y="39" fill={W} fillOpacity="0.85" fontSize="8.5" fontWeight="600">
            main
          </text>
          <rect x="16" y="54" width="372" height="1" fill={W} fillOpacity="0.08" />
          <rect x="64" y="81" width="276" height="2" rx="1" fill={W} fillOpacity="0.12" />
          <rect x="64" y="81" height="2" rx="1" fill={W} filter={`url(#glow${id})`}>
            <A attr="width" v={[0, 276, 276, 0]} t={[0, 0.72, 0.94, 1]} dur={CD} />
          </rect>
          {STAGES.map((s, i) => {
            const x = NX[i];
            const at = (i / 3) * 0.72;
            return (
              <g key={s.label}>
                <circle cx={x} cy="82" r="14" fill="#111" stroke={W} strokeOpacity="0.3" />
                <path
                  d={s.d}
                  transform={`translate(${x} 82)`}
                  stroke={W}
                  strokeOpacity="0.8"
                  strokeWidth="1.3"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <g opacity="0">
                  <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, at, at + 0.03, 0.94, 1]} dur={CD} />
                  <circle cx={x} cy="82" r="14" fill={W} filter={`url(#glow${id})`} />
                  <path
                    d={s.d}
                    transform={`translate(${x} 82)`}
                    stroke="#000"
                    strokeWidth="1.5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
                <circle cx={x} cy="82" r="14" fill="none" stroke={W} opacity="0">
                  <A attr="r" v={[14, 14, 24, 24]} t={[0, at, at + 0.12, 1]} dur={CD} />
                  <A attr="opacity" v={[0, 0, 0.7, 0, 0]} t={[0, at, at + 0.01, at + 0.12, 1]} dur={CD} />
                </circle>
                <text x={x} y="113" textAnchor="middle" fill={W} fillOpacity="0.7" fontSize="8.5" fontWeight="600">
                  {s.label}
                </text>
              </g>
            );
          })}
          <rect x="32" y="126" width="340" height="46" rx="8" fill="#070707" stroke={W} strokeOpacity="0.1" />
          <clipPath id={`log${id}`}>
            <rect x="32" y="130" width="340" height="40" />
          </clipPath>
          <g clipPath={`url(#log${id})`}>
            <g>
              <Move
                v={["0 0", "0 0", "0 -13", "0 -13", "0 -26", "0 -26", "0 -39", "0 -39"]}
                t={[0, 0.2, 0.25, 0.45, 0.5, 0.7, 0.75, 1]}
                dur={CD}
              />
              {LOGS.map((l, i) => (
                <text key={l} x="44" y={140 + i * 13} fill={W} fillOpacity={l.startsWith("✓") ? 0.85 : 0.5} fontSize="8">
                  {l}
                </text>
              ))}
            </g>
          </g>
          <path d="M388 82 H408" stroke={W} strokeOpacity="0.3" strokeDasharray="2 4" />
          <circle r="2.5" fill={W} filter={`url(#glow${id})`} opacity="0">
            <animateMotion
              path="M388 82 H408"
              dur={`${CD}s`}
              repeatCount="indefinite"
              keyPoints="0;0;1;1"
              keyTimes="0;.72;.8;1"
              calcMode="linear"
            />
            <A attr="opacity" v={[0, 0, 1, 0, 0]} t={[0, 0.72, 0.74, 0.8, 1]} dur={CD} />
          </circle>
          <rect x="408" y="16" width="176" height="168" rx="14" fill="#101010" stroke={W} strokeOpacity="0.13" />
          <circle cx="424" cy="36" r="3.5" fill={W}>
            <animate attributeName="opacity" values="1;.25;1" dur="1.6s" repeatCount="indefinite" />
          </circle>
          <text x="434" y="39.5" fill={W} fontSize="10" fontWeight="700">
            uptime
          </text>
          <rect x="526" y="27" width="46" height="18" rx="9" fill={W} />
          <text x="549" y="39" textAnchor="middle" fill="#000" fontSize="8.5" fontWeight="700">
            24/7
          </text>
          {[70, 90].map((y) => (
            <rect key={y} x="420" y={y} width="152" height="1" fill={W} fillOpacity="0.06" />
          ))}
          <clipPath id={`beat${id}`}>
            <rect x="420" y="54" width="152" height="56" />
          </clipPath>
          <g clipPath={`url(#beat${id})`}>
            <path
              d="M420 90h14l5-18 6 30 5-12h18l5-18 6 30 5-12h18l5-18 6 30 5-12h18l5-18 6 30 5-12h18l5-18 6 30 5-12h18l5-18 6 30 5-12h18l5-18 6 30 5-12h20"
              stroke={W}
              strokeWidth="1.5"
              strokeLinejoin="round"
              filter={`url(#glow${id})`}
            >
              <animateTransform attributeName="transform" type="translate" values="0 0;-46 0" dur="1.8s" repeatCount="indefinite" />
            </path>
          </g>
          {[
            { y: 120, label: "backup" },
            { y: 148, label: "ssl" },
          ].map((r, i) => (
            <g key={r.label}>
              <rect x="420" y={r.y} width="152" height="22" rx="7" fill={W} fillOpacity="0.04" stroke={W} strokeOpacity="0.1" />
              {i === 0 ? (
                <path
                  d={`M428 ${r.y + 11}a5 5 0 1 1 1.5 3.6M428 ${r.y + 15.5}v-4h4`}
                  stroke={W}
                  strokeOpacity="0.8"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from={`0 433 ${r.y + 11}`}
                    to={`360 433 ${r.y + 11}`}
                    dur="3s"
                    repeatCount="indefinite"
                  />
                </path>
              ) : (
                <path
                  d={`M429 ${r.y + 10}h8v6.5h-8zM430.5 ${r.y + 10}v-2a2.5 2.5 0 0 1 5 0v2`}
                  stroke={W}
                  strokeOpacity="0.8"
                  fill="none"
                  strokeLinejoin="round"
                />
              )}
              <text x="446" y={r.y + 14.5} fill={W} fillOpacity="0.8" fontSize="8.5" fontWeight="600">
                {r.label}
              </text>
              <circle cx="561" cy={r.y + 11} r="3" fill={W} filter={`url(#glow${id})`}>
                <animate attributeName="opacity" values="1;.35;1" dur={`${1.2 + i * 0.5}s`} repeatCount="indefinite" />
              </circle>
            </g>
          ))}
        </>
      )}
    </Art>
  );
}
