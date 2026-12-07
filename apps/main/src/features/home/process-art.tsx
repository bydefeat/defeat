import type { CSSProperties, ReactNode } from "react";
import { A, Art, Mark, Move, SPLINE } from "~/features/hero/service-art";

const W = "#fff";
const CURSOR = "M0 0v11.5l3-2.8 2.2 4.8 2.2-1-2.2-4.6h4.2z";

function Layer({ on, dim, from = "0 10px", children }: { on: boolean; dim?: boolean; from?: string; children: ReactNode }) {
  const style: CSSProperties = {
    opacity: on ? (dim ? 0.28 : 1) : 0,
    translate: on ? "0 0" : from,
    transition: "opacity .6s, translate .8s cubic-bezier(.16,1,.3,1)",
  };
  return <g style={style}>{children}</g>;
}

function Bar({ x, y, w, o = 0.35, h = 3 }: { x: number; y: number; w: number; o?: number; h?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={W} fillOpacity={o} />;
}

function Tick({ x, y, at, dur }: { x: number; y: number; at: number; dur: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="4.5" fill="none" stroke={W} strokeOpacity="0.35" />
      <g opacity="0">
        <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, at, at + 0.04, 0.94, 1]} dur={dur} />
        <circle cx={x} cy={y} r="4.5" fill={W} />
        <path
          d={`M${x - 2} ${y}l1.4 1.4 2.6-2.8`}
          stroke="#000"
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

function Wireframe() {
  const ring = "M63 128 C98 128 102 156 63 156 C24 156 26 128 63 128";
  return (
    <>
      <g stroke={W} strokeOpacity="0.4" strokeDasharray="4 3" fill="none">
        <animate attributeName="stroke-dashoffset" values="0;-14" dur="1.4s" repeatCount="indefinite" />
        <rect x="36" y="58" width="296" height="14" rx="4" />
        <rect x="36" y="84" width="150" height="12" rx="3" />
        <rect x="36" y="101" width="118" height="12" rx="3" />
        <rect x="36" y="119" width="130" height="5" rx="2.5" />
        <rect x="40" y="134" width="46" height="16" rx="8" />
        <rect x="200" y="84" width="132" height="66" rx="6" />
        <path d="M200 84L332 150M332 84L200 150" />
        {[36, 138, 240].map((x) => (
          <rect key={x} x={x} y="164" width="92" height="56" rx="7" />
        ))}
      </g>
      <path d={ring} stroke={W} strokeWidth="1.4" fill="none" strokeLinecap="round" strokeDasharray="150" strokeDashoffset="150">
        <A attr="stroke-dashoffset" v={[150, 150, 0, 0, 150]} t={[0, 0.15, 0.5, 0.9, 1]} dur={6} />
      </path>
      <g>
        <animateMotion
          path={ring}
          dur="6s"
          repeatCount="indefinite"
          keyPoints="0;0;1;1"
          keyTimes="0;.15;.5;1"
          calcMode="spline"
          keySplines={`0 0 1 1;${SPLINE};0 0 1 1`}
        />
        <path d={CURSOR} fill={W} stroke="#000" strokeWidth="0.8" />
      </g>
      {[
        [190, 86, "1", 0.2],
        [92, 136, "2", 0.4],
        [234, 166, "3", 0.6],
      ].map(([x, y, n, at]) => (
        <g key={n as string} opacity="0">
          <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, at as number, (at as number) + 0.05, 0.92, 1]} dur={6} />
          <circle cx={x} cy={y} r="6.5" fill={W} />
          <text x={x} y={(y as number) + 2.4} textAnchor="middle" fontSize="7" fontWeight="700" fill="#000">
            {n}
          </text>
        </g>
      ))}
      <g transform="rotate(6 338 118)">
        <rect x="300" y="92" width="80" height="62" rx="6" fill="#e9e9e9" />
        <text x="309" y="105" fontSize="7" fontWeight="700" fill="#000">
          User flow
        </text>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <circle cx={314 + i * 26} cy="124" r="6" fill="none" stroke="#000" strokeOpacity="0.7" />
            {i < 2 && <path d={`M${321 + i * 26} 124h12`} stroke="#000" strokeOpacity="0.5" strokeDasharray="2 2" />}
          </g>
        ))}
        <rect x="309" y="144" width="34" height="2.5" rx="1.25" fill="#000" fillOpacity="0.35" />
        <rect x="309" y="138" width="50" height="2.5" rx="1.25" fill="#000" fillOpacity="0.55" />
      </g>
    </>
  );
}

function Interface({ id }: { id: string }) {
  const line = "M208 140 L224 128 L240 132 L256 116 L272 120 L288 104 L304 108 L322 94";
  return (
    <>
      <g fill={W}>
        <Mark x={37} y={60} size={11} />
      </g>
      <text x="52" y="68.5" fontSize="7" fontWeight="700" fill={W}>
        DEFEAT
      </text>
      {["Home", "Work", "Contact"].map((l, i) => (
        <text key={l} x={186 + i * 30} y="68" fontSize="6" fill={W} fillOpacity={i ? 0.45 : 0.85}>
          {l}
        </text>
      ))}
      <rect x="288" y="59" width="44" height="13" rx="6.5" fill={W} />
      <text x="310" y="67.8" textAnchor="middle" fontSize="6" fontWeight="700" fill="#000">
        Start
      </text>
      <text x="36" y="95" fontSize="14" fontWeight="700" fill={W}>
        Build software
      </text>
      <text x="36" y="112" fontSize="14" fontWeight="700" fill={W} fillOpacity="0.5">
        that runs.
      </text>
      <Bar x={36} y={119} w={128} o={0.3} />
      <Bar x={36} y={125} w={96} o={0.2} />
      <g>
        <rect x="36" y="135" width="52" height="15" rx="7.5" fill={W} filter={`url(#glow${id})`}>
          <A attr="fill-opacity" v={[1, 1, 0.7, 1, 1]} t={[0, 0.55, 0.6, 0.66, 1]} dur={6} />
        </rect>
        <text x="62" y="145" textAnchor="middle" fontSize="6" fontWeight="700" fill="#000">
          Get quote
        </text>
        <rect x="94" y="135" width="42" height="15" rx="7.5" fill={W} fillOpacity="0.06" stroke={W} strokeOpacity="0.3" />
        <text x="115" y="145" textAnchor="middle" fontSize="6" fontWeight="600" fill={W}>
          Demo
        </text>
      </g>
      <rect x="200" y="80" width="132" height="72" rx="9" fill={`url(#panel${id})`} stroke={W} strokeOpacity="0.18" />
      <text x="210" y="93" fontSize="6" fontWeight="600" fill={W} fillOpacity="0.6">
        Overview
      </text>
      <rect x="300" y="87" width="24" height="8" rx="4" fill={W} fillOpacity="0.1" />
      {[104, 118, 132].map((y) => (
        <rect key={y} x="208" y={y} width="116" height="0.6" fill={W} fillOpacity="0.08" />
      ))}
      <path d={`${line} V146 H208Z`} fill={W} fillOpacity="0.08" />
      <path d={line} stroke={W} strokeWidth="1.3" fill="none" strokeLinejoin="round" />
      <circle r="2.6" fill={W} filter={`url(#glow${id})`}>
        <animateMotion path={line} dur="4s" repeatCount="indefinite" />
      </circle>
      {[36, 138, 240].map((x, i) => (
        <g key={x}>
          <rect x={x} y="164" width="92" height="56" rx="9" fill={W} fillOpacity="0.04" stroke={W} strokeOpacity="0.13" />
          <rect x={x + 9} y="173" width="14" height="14" rx="4" fill={W} fillOpacity={0.2 + i * 0.15} />
          <Bar x={x + 9} y={194} w={[58, 50, 64][i]} o={0.6} />
          <Bar x={x + 9} y={201} w={[44, 56, 38][i]} o={0.25} />
          <rect x={x + 66} y="175" width="17" height="9" rx="4.5" fill={W} fillOpacity="0.15" />
          <circle cx={x + 70.5} cy="179.5" r="3" fill={W}>
            {i === 1 && <A attr="cx" v={[x + 70.5, x + 70.5, x + 78.5, x + 78.5, x + 70.5]} t={[0, 0.3, 0.38, 0.8, 0.88]} dur={6} />}
          </circle>
        </g>
      ))}
      <g>
        <Move v={["300 110", "300 110", "70 145", "70 145", "300 110"]} t={[0, 0.2, 0.52, 0.85, 1]} dur={6} />
        <circle r="7" fill="none" stroke={W} strokeOpacity="0">
          <A attr="r" v={[2, 2, 12, 12]} t={[0, 0.55, 0.68, 1]} dur={6} />
          <A attr="stroke-opacity" v={[0, 0, 0.8, 0, 0]} t={[0, 0.54, 0.56, 0.68, 1]} dur={6} />
        </circle>
        <path d={CURSOR} fill={W} stroke="#000" strokeWidth="0.8" />
      </g>
      <g>
        <rect x="2" y="150" width="62" height="74" rx="9" fill="#141414" stroke={W} strokeOpacity="0.3" />
        <text x="10" y="163" fontSize="5.5" fontWeight="700" fill={W} fillOpacity="0.6">
          Tokens
        </text>
        {[1, 0.7, 0.4, 0.15].map((o, i) => (
          <circle key={o} cx={14 + i * 12} cy="174" r="4.5" fill={W} fillOpacity={o} stroke={W} strokeOpacity="0.3" />
        ))}
        <text x="10" y="200" fontSize="15" fontWeight="700" fill={W}>
          Aa
        </text>
        <rect x="36" y="190" width="20" height="10" rx="5" fill={W} fillOpacity="0.85" />
        <circle cx="41" cy="195" r="3.5" fill="#000">
          <A attr="cx" v={[41, 41, 51, 51, 41]} t={[0, 0.25, 0.32, 0.75, 0.82]} dur={6} />
        </circle>
        <Bar x={10} y={210} w={44} o={0.3} />
      </g>
    </>
  );
}

const CODE: [string, number][][] = [
  [
    ["import ", 1],
    ["{ serve } ", 0.75],
    ["from ", 1],
    ['"@defeat/api"', 0.45],
  ],
  [],
  [
    ["export async function ", 1],
    ["GET", 0.8],
    ["() {", 0.6],
  ],
  [
    ["  const ", 1],
    ["orders = ", 0.75],
    ["await ", 1],
    ["db.orders()", 0.6],
  ],
  [
    ["  return ", 1],
    ["Response.json", 0.75],
    ["(orders)", 0.6],
  ],
  [["}", 0.6]],
  [],
  [
    ["test", 0.8],
    ["(", 0.6],
    ['"GET /orders"', 0.45],
    [", ok)", 0.6],
  ],
];
const CD = 7;

function Editor({ id }: { id: string }) {
  return (
    <>
      <g filter={`url(#soft${id})`}>
        <rect x="160" y="70" width="230" height="150" rx="12" fill="#000" fillOpacity="0.9" />
      </g>
      <rect x="152" y="60" width="232" height="150" rx="11" fill="#070707" stroke={W} strokeOpacity="0.32" />
      <rect x="152" y="60" width="232" height="18" rx="11" fill={W} fillOpacity="0.04" />
      <rect x="160" y="64" width="44" height="14" rx="4" fill={W} fillOpacity="0.1" />
      <text x="168" y="73.5" fontSize="6" fontWeight="600" fill={W}>
        app.tsx
      </text>
      <text x="214" y="73.5" fontSize="6" fill={W} fillOpacity="0.4">
        api.ts
      </text>
      <rect x="152" y="78" width="232" height="0.8" fill={W} fillOpacity="0.1" />
      <clipPath id={`type${id}`}>
        <rect x="152" y="80" width="232" height="0">
          <animate
            attributeName="height"
            values="0;12;12;23;34;45;56;67;78;90;90"
            keyTimes="0;.06;.12;.2;.28;.36;.44;.52;.6;.68;1"
            dur={`${CD}s`}
            calcMode="discrete"
            repeatCount="indefinite"
          />
        </rect>
      </clipPath>
      {CODE.map((_, i) => (
        <text key={i} x="166" y={90 + i * 11} textAnchor="end" fontSize="5.5" fill={W} fillOpacity="0.25">
          {i + 1}
        </text>
      ))}
      <g clipPath={`url(#type${id})`}>
        {CODE.map((tokens, i) => (
          <text key={i} x="174" y={90 + i * 11} fontSize="6.2" fill={W} xmlSpace="preserve">
            {tokens.map(([s, o], k) => (
              <tspan key={k} fillOpacity={o} fontWeight={o === 1 ? 700 : 400}>
                {s}
              </tspan>
            ))}
          </text>
        ))}
      </g>
      <rect x="174" y="83" width="1.4" height="9" fill={W}>
        <animate
          attributeName="y"
          values="83;83;94;105;116;127;138;149;160;160"
          keyTimes="0;.06;.12;.2;.28;.36;.44;.52;.6;1"
          dur={`${CD}s`}
          calcMode="discrete"
          repeatCount="indefinite"
        />
        <animate attributeName="opacity" values="1;0" dur="0.8s" calcMode="discrete" repeatCount="indefinite" />
      </rect>
      <rect x="152" y="172" width="232" height="0.8" fill={W} fillOpacity="0.1" />
      <text x="162" y="184" fontSize="6" fontWeight="600" fill={W} fillOpacity="0.7">
        $ npm test
      </text>
      {["unit", "e2e", "build"].map((l, i) => (
        <g key={l}>
          <Tick x={168 + i * 62} y={198} at={0.62 + i * 0.08} dur={CD} />
          <text x={177 + i * 62} y="200" fontSize="6" fill={W} fillOpacity="0.8">
            {l}
          </text>
        </g>
      ))}
      <g opacity="0">
        <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, 0.88, 0.9, 0.96, 1]} dur={CD} />
        <rect x="320" y="178" width="56" height="13" rx="6.5" fill={W} />
        <text x="348" y="186.8" textAnchor="middle" fontSize="6" fontWeight="700" fill="#000">
          passed
        </text>
      </g>
    </>
  );
}

const BEAT = `M38 132h12${"l4-14 5 26 5-12h14".repeat(8)}`;

function Monitor({ id }: { id: string }) {
  return (
    <>
      <text x="36" y="70" fontSize="9" fontWeight="700" fill={W}>
        Status
      </text>
      <rect x="252" y="60" width="80" height="14" rx="7" fill={W} fillOpacity="0.08" stroke={W} strokeOpacity="0.25" />
      <circle cx="262" cy="67" r="2.6" fill={W}>
        <animate attributeName="opacity" values="1;.25;1" dur="1.4s" repeatCount="indefinite" />
      </circle>
      <text x="268" y="69.3" fontSize="6" fontWeight="600" fill={W}>
        Operational
      </text>
      <rect x="36" y="82" width="190" height="82" rx="9" fill={W} fillOpacity="0.035" stroke={W} strokeOpacity="0.14" />
      <text x="46" y="95" fontSize="6" fill={W} fillOpacity="0.55">
        Requests
      </text>
      {[110, 126, 142].map((y) => (
        <rect key={y} x="44" y={y} width="174" height="0.6" fill={W} fillOpacity="0.07" />
      ))}
      <clipPath id={`beat${id}`}>
        <rect x="40" y="100" width="182" height="58" />
      </clipPath>
      <g clipPath={`url(#beat${id})`}>
        <path d={BEAT} stroke={W} strokeWidth="1.4" fill="none" strokeLinejoin="round" filter={`url(#glow${id})`}>
          <animateTransform attributeName="transform" type="translate" values="0 0;-28 0" dur="1.4s" repeatCount="indefinite" />
        </path>
      </g>
      <rect x="236" y="82" width="96" height="82" rx="9" fill={W} fillOpacity="0.035" stroke={W} strokeOpacity="0.14" />
      {["api", "web", "db"].map((s, i) => (
        <g key={s}>
          <rect x="244" y={92 + i * 23} width="80" height="17" rx="5" fill={W} fillOpacity="0.05" />
          <circle cx="252" cy={100.5 + i * 23} r="2.4" fill={W}>
            <animate attributeName="opacity" values="1;.3;1" dur={`${0.9 + i * 0.35}s`} repeatCount="indefinite" />
          </circle>
          <text x="259" y={102.7 + i * 23} fontSize="6" fontWeight="600" fill={W} fillOpacity="0.85">
            {s}
          </text>
          <rect x="284" y={99 + i * 23} width="32" height="3" rx="1.5" fill={W} fillOpacity="0.12" />
          <rect x="284" y={99 + i * 23} height="3" rx="1.5" fill={W} fillOpacity="0.6">
            <A attr="width" v={[10 + i * 6, 26 - i * 4, 10 + i * 6]} t={[0, 0.5, 1]} dur={2.4 + i * 0.6} />
          </rect>
        </g>
      ))}
      <text x="36" y="180" fontSize="6" fill={W} fillOpacity="0.55">
        Uptime 24/7
      </text>
      {Array.from({ length: 30 }, (_, i) => (
        <rect key={i} x={36 + i * 6.4} y="186" width="4" height="16" rx="1.5" fill={W} fillOpacity="0.75">
          {i % 7 === 3 && (
            <animate attributeName="fill-opacity" values=".75;.2;.75" dur="2.2s" begin={`${i * 0.1}s`} repeatCount="indefinite" />
          )}
        </rect>
      ))}
      <rect x="36" y="210" width="186" height="0.8" fill={W} fillOpacity="0.08" />
      <g>
        <rect x="262" y="176" width="124" height="48" rx="11" fill="#121212" stroke={W} strokeOpacity="0.35" />
        <circle cx="284" cy="200" r="10" fill="none" stroke={W} strokeOpacity="0.15" strokeWidth="2.5" />
        <circle
          cx="284"
          cy="200"
          r="10"
          fill="none"
          stroke={W}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="63"
          transform="rotate(-90 284 200)"
        >
          <A attr="stroke-dashoffset" v={[63, 0, 0, 63]} t={[0, 0.6, 0.95, 1]} dur={4} />
        </circle>
        <text x="300" y="196" fontSize="7" fontWeight="700" fill={W}>
          Backup
        </text>
        <text x="300" y="206" fontSize="6" fill={W} fillOpacity="0.5">
          daily
        </text>
        <g opacity="0">
          <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, 0.6, 0.64, 0.95, 1]} dur={4} />
          <circle cx="370" cy="200" r="6" fill={W} />
          <path d="M367.4 200.2l1.8 1.8 3.4-3.6" stroke="#000" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </>
  );
}

export function ProcessScreen({ step }: { step: number }) {
  return (
    <Art freezeAt={3} viewBox="0 0 400 260">
      {(id) => (
        <>
          <g filter={`url(#soft${id})`}>
            <rect x="34" y="40" width="320" height="212" rx="16" fill="#fff" fillOpacity="0.05" />
          </g>
          <rect x="24" y="24" width="320" height="212" rx="14" fill="#0a0a0a" stroke={W} strokeOpacity="0.18" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={37 + i * 9} cy="36" r="2.6" fill={W} fillOpacity="0.25" />
          ))}
          <rect x="124" y="30" width="120" height="12" rx="6" fill={W} fillOpacity="0.06" />
          <rect x="164" y="34" width="5" height="4.5" rx="1" fill={W} fillOpacity="0.5" />
          <text x="172" y="38.6" fontSize="6" fill={W} fillOpacity="0.55">
            defeat.vn
          </text>
          <rect x="24" y="48" width="320" height="0.8" fill={W} fillOpacity="0.1" />
          <Layer on={step === 0}>
            <Wireframe />
          </Layer>
          <Layer on={step === 1 || step === 2} dim={step === 2}>
            <Interface id={id} />
          </Layer>
          <Layer on={step === 2} from="24px 0">
            <Editor id={id} />
          </Layer>
          <Layer on={step === 3} from="0 16px">
            <Monitor id={id} />
          </Layer>
        </>
      )}
    </Art>
  );
}
