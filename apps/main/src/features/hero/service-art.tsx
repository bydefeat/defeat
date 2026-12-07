import { useEffect, useId, useRef, type ReactNode, type SVGProps } from "react";
import { MARK_PATHS } from "~/features/light-grid/light-grid";

export const SPLINE = ".45 0 .2 1";

type Anim = { attr: string; v: (string | number)[]; t: number[]; dur: number; discrete?: boolean };

export function A({ attr, v, t, dur, discrete }: Anim) {
  return (
    <animate
      attributeName={attr}
      values={v.join(";")}
      keyTimes={t.join(";")}
      dur={`${dur}s`}
      repeatCount="indefinite"
      calcMode={discrete ? "discrete" : "spline"}
      keySplines={
        discrete
          ? undefined
          : t
              .slice(1)
              .map(() => SPLINE)
              .join(";")
      }
    />
  );
}

export function Move({ v, t, dur, type = "translate" }: { v: string[]; t: number[]; dur: number; type?: "translate" | "scale" }) {
  return (
    <animateTransform
      attributeName="transform"
      type={type}
      values={v.join(";")}
      keyTimes={t.join(";")}
      dur={`${dur}s`}
      repeatCount="indefinite"
      calcMode="spline"
      keySplines={t
        .slice(1)
        .map(() => SPLINE)
        .join(";")}
    />
  );
}

export function Mark({ x, y, size, ...props }: { x: number; y: number; size: number } & SVGProps<SVGGElement>) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 499.5}) translate(0 -28.45)`} {...props}>
      {MARK_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </g>
  );
}

export function Art({
  freezeAt,
  viewBox = "0 0 300 192",
  children,
}: {
  freezeAt: number;
  viewBox?: string;
  children: (id: string) => ReactNode;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId().replace(/:/g, "");
  useEffect(() => {
    const svg = ref.current;
    if (!svg || !matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    svg.setCurrentTime(freezeAt);
    svg.pauseAnimations();
  }, [freezeAt]);
  return (
    <svg ref={ref} viewBox={viewBox} className="size-full" fill="none" aria-hidden>
      <defs>
        <filter id={`glow${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`soft${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <radialGradient id={`halo${id}`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`panel${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.03" />
        </linearGradient>
      </defs>
      {children(id)}
    </svg>
  );
}

const HUB = { x: 150, y: 56 };
const NODES = [
  { label: "ERP", x: 58, y: 154 },
  { label: "CRM", x: 150, y: 154 },
  { label: "API", x: 242, y: 154 },
];
const SD = 3.6;

export function SoftwareArt() {
  return (
    <Art freezeAt={1}>
      {(id) => (
        <>
          <circle cx={HUB.x} cy={HUB.y} r="60" fill={`url(#halo${id})`}>
            <A attr="r" v={[48, 62, 48]} t={[0, 0.5, 1]} dur={SD} />
          </circle>
          {[0, 1].map((i) => (
            <circle key={i} cx={HUB.x} cy={HUB.y} r="28" stroke="#fff" strokeWidth="1">
              <animate attributeName="r" values="28;58" dur={`${SD / 2}s`} begin={`${i * (SD / 4)}s`} repeatCount="indefinite" />
              <animate
                attributeName="stroke-opacity"
                values=".45;0"
                dur={`${SD / 2}s`}
                begin={`${i * (SD / 4)}s`}
                repeatCount="indefinite"
              />
            </circle>
          ))}
          {[
            { r: 40, dur: 24, dash: "1 7", o: 0.3 },
            { r: 47, dur: 36, dash: "18 10 2 10", o: 0.16 },
          ].map((o, i) => (
            <circle
              key={o.r}
              cx={HUB.x}
              cy={HUB.y}
              r={o.r}
              stroke="#fff"
              strokeOpacity={o.o}
              strokeDasharray={o.dash}
              strokeLinecap="round"
            >
              <animateTransform
                attributeName="transform"
                type="rotate"
                from={`${i ? 360 : 0} ${HUB.x} ${HUB.y}`}
                to={`${i ? 0 : 360} ${HUB.x} ${HUB.y}`}
                dur={`${o.dur}s`}
                repeatCount="indefinite"
              />
            </circle>
          ))}
          {NODES.map((n, i) => {
            const down = `M${HUB.x} ${HUB.y + 28} C${HUB.x} ${HUB.y + 70} ${n.x} ${n.y - 62} ${n.x} ${n.y - 15}`;
            const up = `M${n.x} ${n.y - 15} C${n.x} ${n.y - 62} ${HUB.x} ${HUB.y + 70} ${HUB.x} ${HUB.y + 28}`;
            const start = (i * SD) / 3;
            const arrive = 0.42;
            return (
              <g key={n.label}>
                <path d={down} stroke="#fff" strokeOpacity="0.12" />
                <path d={down} stroke="#fff" strokeOpacity="0.5" strokeDasharray="2 6" strokeLinecap="round">
                  <animate attributeName="stroke-dashoffset" values="0;-16" dur="0.8s" repeatCount="indefinite" />
                </path>
                <circle r="2.8" fill="#fff" filter={`url(#glow${id})`} opacity="0">
                  <animateMotion
                    dur={`${SD}s`}
                    begin={`${start}s`}
                    repeatCount="indefinite"
                    path={down}
                    keyPoints="0;1;1"
                    keyTimes={`0;${arrive};1`}
                    calcMode="spline"
                    keySplines={`${SPLINE};0 0 1 1`}
                  />
                  <animate
                    attributeName="opacity"
                    values="0;1;1;0;0"
                    keyTimes={`0;.04;${arrive - 0.04};${arrive};1`}
                    dur={`${SD}s`}
                    begin={`${start}s`}
                    repeatCount="indefinite"
                  />
                </circle>
                <circle r="1.8" fill="#fff" opacity="0">
                  <animateMotion
                    dur={`${SD}s`}
                    begin={`${start}s`}
                    repeatCount="indefinite"
                    path={up}
                    keyPoints="0;0;1;1"
                    keyTimes="0;.55;.92;1"
                    calcMode="spline"
                    keySplines={`0 0 1 1;${SPLINE};0 0 1 1`}
                  />
                  <animate
                    attributeName="opacity"
                    values="0;0;.7;.7;0;0"
                    keyTimes="0;.55;.58;.88;.92;1"
                    dur={`${SD}s`}
                    begin={`${start}s`}
                    repeatCount="indefinite"
                  />
                </circle>
                <rect
                  x={n.x - 28}
                  y={n.y - 15}
                  width="56"
                  height="30"
                  rx="9"
                  fill="rgb(255 255 255 / 0.05)"
                  stroke="#fff"
                  strokeOpacity="0.16"
                >
                  <animate
                    attributeName="stroke-opacity"
                    values=".16;.16;.95;.16;.16"
                    keyTimes={`0;${arrive - 0.02};${arrive + 0.02};${arrive + 0.2};1`}
                    dur={`${SD}s`}
                    begin={`${start}s`}
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="fill-opacity"
                    values="1;1;3;1;1"
                    keyTimes={`0;${arrive - 0.02};${arrive + 0.02};${arrive + 0.2};1`}
                    dur={`${SD}s`}
                    begin={`${start}s`}
                    repeatCount="indefinite"
                  />
                </rect>
                <circle cx={n.x - 17} cy={n.y} r="2" fill="#fff" fillOpacity="0.35">
                  <animate
                    attributeName="fill-opacity"
                    values=".35;.35;1;.35;.35"
                    keyTimes={`0;${arrive};${arrive + 0.04};${arrive + 0.3};1`}
                    dur={`${SD}s`}
                    begin={`${start}s`}
                    repeatCount="indefinite"
                  />
                </circle>
                <text
                  x={n.x + 5}
                  y={n.y + 3.8}
                  textAnchor="middle"
                  fill="#fff"
                  fillOpacity="0.9"
                  fontSize="10.5"
                  fontWeight="600"
                  letterSpacing="0.5"
                  filter={`url(#glow${id})`}
                >
                  {n.label}
                </text>
              </g>
            );
          })}
          <rect x={HUB.x - 28} y={HUB.y - 28} width="56" height="56" rx="16" fill="#0d0d0d" stroke="#fff" strokeOpacity="0.3" />
          <rect x={HUB.x - 28} y={HUB.y - 28} width="56" height="56" rx="16" fill={`url(#panel${id})`} />
          <Mark x={HUB.x - 17} y={HUB.y - 15.5} size={34} fill="#fff" filter={`url(#glow${id})`} />
        </>
      )}
    </Art>
  );
}

const WD = 6.5;
const TYPE_T = [0, ...Array.from({ length: 10 }, (_, i) => +(0.03 + i * 0.012).toFixed(3))];
const TYPE_W = [0, ...Array.from({ length: 10 }, (_, i) => i * 4.4)];

function rise(i: number, from = 0.3, step = 0.05) {
  const a = +(from + i * step).toFixed(3);
  return { a, b: +(a + 0.12).toFixed(3) };
}

export function WebArt() {
  return (
    <Art freezeAt={WD * 0.8}>
      {(id) => (
        <>
          <rect x="40" y="40" width="220" height="150" rx="16" fill="#fff" opacity="0.12" filter={`url(#soft${id})`} />
          <rect x="22" y="22" width="256" height="190" rx="12" fill="#0b0b0b" stroke="#fff" strokeOpacity="0.18" />
          <path d="M22 46h256" stroke="#fff" strokeOpacity="0.1" />
          {[36, 46, 56].map((cx) => (
            <circle key={cx} cx={cx} cy="34" r="2.6" fill="#fff" fillOpacity="0.25" />
          ))}
          <rect x="70" y="28" width="150" height="12" rx="6" fill="#fff" fillOpacity="0.06" stroke="#fff" strokeOpacity="0.08" />
          <path
            d="M78.5 33.2v-1.3a1.6 1.6 0 0 1 3.2 0v1.3M77.6 33.2h5v3.6h-5z"
            stroke="#fff"
            strokeOpacity="0.6"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <clipPath id={`type${id}`}>
            <rect x="87" y="28" height="12" width="0">
              <A attr="width" v={TYPE_W} t={TYPE_T} dur={WD} discrete />
            </rect>
          </clipPath>
          <text x="87" y="36.8" fontSize="7.5" fill="#fff" fillOpacity="0.85" clipPath={`url(#type${id})`}>
            defeat.vn
          </text>
          <rect y="30.5" width="0.8" height="7" fill="#fff" x="87">
            <A attr="x" v={TYPE_W.map((w) => 87 + w)} t={TYPE_T} dur={WD} discrete />
            <animate attributeName="opacity" values="1;0" dur="0.9s" calcMode="discrete" repeatCount="indefinite" />
          </rect>
          <rect x="22" y="45.2" height="1.6" width="0" fill="#fff" filter={`url(#glow${id})`}>
            <A attr="width" v={[0, 0, 256, 256, 256]} t={[0, 0.15, 0.3, 0.33, 1]} dur={WD} />
            <A attr="opacity" v={[1, 1, 1, 0, 0]} t={[0, 0.15, 0.3, 0.34, 1]} dur={WD} />
          </rect>

          <g opacity="0">
            <A attr="opacity" v={[0, 0, 1, 1, 0, 0]} t={[0, 0.2, 0.28, 0.9, 0.97, 1]} dur={WD} />
            <Mark x={34} y={55} size={10} fill="#fff" />
            {[
              [206, 218],
              [226, 238],
              [246, 264],
            ].map(([x1, x2]) => (
              <path key={x1} d={`M${x1} 60H${x2}`} stroke="#fff" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />
            ))}

            <g>
              <Move v={["0 10", "0 10", "0 0", "0 0"]} t={[0, 0.22, 0.36, 1]} dur={WD} />
              <rect x="34" y="72" width="232" height="50" rx="9" fill={`url(#panel${id})`} stroke="#fff" strokeOpacity="0.12" />
              <path
                d="M46 87H150"
                stroke="#fff"
                strokeOpacity="0.9"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="104"
                filter={`url(#glow${id})`}
              >
                <A attr="stroke-dashoffset" v={[104, 104, 0, 0]} t={[0, 0.28, 0.42, 1]} dur={WD} />
              </path>
              <path d="M46 97H120" stroke="#fff" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" strokeDasharray="74">
                <A attr="stroke-dashoffset" v={[74, 74, 0, 0]} t={[0, 0.32, 0.45, 1]} dur={WD} />
              </path>
              <rect x="46" y="105" width="34" height="10" rx="5" fill="#fff">
                <A attr="fill-opacity" v={[0, 0, 1, 1, 0.55, 1, 1]} t={[0, 0.36, 0.44, 0.73, 0.75, 0.8, 1]} dur={WD} />
              </rect>
              <rect x="196" y="80" width="58" height="34" rx="6" fill="#fff" fillOpacity="0.07" stroke="#fff" strokeOpacity="0.1" />
              <path d="M200 112l14-13 9 8 8-6 19 11z" fill="#fff" fillOpacity="0.28" />
              <circle cx="241" cy="89" r="3.5" fill="#fff" filter={`url(#glow${id})`}>
                <A attr="fill-opacity" v={[0.5, 1, 0.5]} t={[0, 0.5, 1]} dur={WD / 2} />
              </circle>
            </g>

            {[34, 114, 194].map((x, i) => {
              const { a, b } = rise(i, 0.34, 0.05);
              return (
                <g key={x}>
                  <Move v={["0 14", "0 14", "0 0", "0 0"]} t={[0, a, b, 1]} dur={WD} />
                  <A attr="opacity" v={[0, 0, 1, 1]} t={[0, a, b, 1]} dur={WD} />
                  <rect x={x} y="130" width="72" height="50" rx="8" fill="#fff" fillOpacity="0.05" stroke="#fff" strokeOpacity="0.12" />
                  <path d={`M${x + 8} 139h22`} stroke="#fff" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
                </g>
              );
            })}
            <path
              d="M41 172l10-8 10 4 12-13 11 5 15-12"
              stroke="#fff"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="80"
              filter={`url(#glow${id})`}
            >
              <A attr="stroke-dashoffset" v={[80, 80, 0, 0]} t={[0, 0.48, 0.64, 1]} dur={WD} />
            </path>
            <circle cx="99" cy="148" r="2.2" fill="#fff" opacity="0" filter={`url(#glow${id})`}>
              <A attr="opacity" v={[0, 0, 1, 1]} t={[0, 0.63, 0.66, 1]} dur={WD} />
            </circle>
            {[14, 22, 10, 26].map((h, i) => {
              const { a, b } = rise(i, 0.5, 0.03);
              return (
                <rect key={i} x={124 + i * 13} width="8" rx="2" fill="#fff" fillOpacity={0.25 + i * 0.15} y="174" height="0">
                  <A attr="y" v={[174, 174, 174 - h, 174 - h]} t={[0, a, b, 1]} dur={WD} />
                  <A attr="height" v={[0, 0, h, h]} t={[0, a, b, 1]} dur={WD} />
                </rect>
              );
            })}
            <circle cx="230" cy="158" r="12" stroke="#fff" strokeOpacity="0.12" strokeWidth="3" opacity="0">
              <A attr="opacity" v={[0, 0, 1, 1]} t={[0, 0.44, 0.56, 1]} dur={WD} />
            </circle>
            <circle
              cx="230"
              cy="158"
              r="12"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="75.4"
              transform="rotate(-90 230 158)"
              filter={`url(#glow${id})`}
            >
              <A attr="stroke-dashoffset" v={[75.4, 75.4, 0, 0]} t={[0, 0.52, 0.7, 1]} dur={WD} />
            </circle>
            <path
              d="M225 158l3.5 3.5 6.5-7"
              stroke="#fff"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="16"
            >
              <A attr="stroke-dashoffset" v={[16, 16, 0, 0]} t={[0, 0.68, 0.74, 1]} dur={WD} />
            </path>

            <circle cx="63" cy="110" r="0" stroke="#fff" strokeWidth="1.2" opacity="0">
              <A attr="r" v={[0, 0, 2, 18, 18]} t={[0, 0.74, 0.745, 0.88, 1]} dur={WD} />
              <A attr="opacity" v={[0, 0, 0.9, 0, 0]} t={[0, 0.74, 0.745, 0.88, 1]} dur={WD} />
            </circle>
            <g>
              <Move v={["238 176", "238 176", "61 108", "61 108"]} t={[0, 0.5, 0.72, 1]} dur={WD} />
              <g>
                <Move type="scale" v={["1", "1", "0.8", "1", "1"]} t={[0, 0.72, 0.745, 0.78, 1]} dur={WD} />
                <path
                  d="M0 0v13l3.4-3.1 2.6 5.6 2.3-1-2.5-5.4h4.8z"
                  fill="#fff"
                  stroke="#000"
                  strokeWidth="0.8"
                  strokeLinejoin="round"
                  filter={`url(#glow${id})`}
                />
              </g>
            </g>
          </g>
        </>
      )}
    </Art>
  );
}

const MD = 7.5;
const APPLE =
  "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701";
const ANDROID =
  "M18.4395 5.5586c-.675 1.1664-1.352 2.3318-2.0274 3.498-.0366-.0155-.0742-.0286-.1113-.043-1.8249-.6957-3.484-.8-4.42-.787-1.8551.0185-3.3544.4643-4.2597.8203-.084-.1494-1.7526-3.021-2.0215-3.4864a1.1451 1.1451 0 0 0-.1406-.1914c-.3312-.364-.9054-.4859-1.379-.203-.475.282-.7136.9361-.3886 1.5019 1.9466 3.3696-.0966-.2158 1.9473 3.3593.0172.031-.4946.2642-1.3926 1.0177C2.8987 12.176.452 14.772 0 18.9902h24c-.119-1.1108-.3686-2.099-.7461-3.0683-.7438-1.9118-1.8435-3.2928-2.7402-4.1836a12.1048 12.1048 0 0 0-2.1309-1.6875c.6594-1.122 1.312-2.2559 1.9649-3.3848.2077-.3615.1886-.7956-.0079-1.1191a1.1001 1.1001 0 0 0-.8515-.5332c-.5225-.0536-.9392.3128-1.0488.5449zm-.0391 8.461c.3944.5926.324 1.3306-.1563 1.6503-.4799.3197-1.188.0985-1.582-.4941-.3944-.5927-.324-1.3307.1563-1.6504.4727-.315 1.1812-.1086 1.582.4941zM7.207 13.5273c.4803.3197.5506 1.0577.1563 1.6504-.394.5926-1.1038.8138-1.584.4941-.48-.3197-.5503-1.0577-.1563-1.6504.4008-.6021 1.1087-.8106 1.584-.4941z";

const GRID = [58, 86, 114].flatMap((y) => [112, 140, 168].map((x) => ({ x, y })));
const TAP = { x: 140, y: 86 };
const ISLAND = [0, 0.05, 0.11, 0.34, 0.4, 1];
const APP = [0, 0.46, 0.47, 0.55, 0.85, 0.93, 0.94, 1];

function Chip({ x, y, w, d, label, delay, id }: { x: number; y: number; w: number; d: string; label: string; delay: number; id: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0 0;0 -5;0 0"
          dur="4s"
          begin={`${delay}s`}
          repeatCount="indefinite"
          calcMode="spline"
          keySplines={`${SPLINE};${SPLINE}`}
        />
        <rect width={w} height="26" rx="13" fill="#0c0c0c" fillOpacity="0.92" stroke="#fff" strokeOpacity="0.2" />
        <g transform="translate(10 6.5) scale(0.54)" fill="#fff" filter={`url(#glow${id})`}>
          <path d={d} />
        </g>
        <text x="28" y="16.8" fontSize="10" fontWeight="500" fill="#fff" fillOpacity="0.9">
          {label}
        </text>
      </g>
    </g>
  );
}

export function MobileArt() {
  return (
    <Art freezeAt={MD * 0.7}>
      {(id) => (
        <>
          <path
            id={`sync${id}`}
            d="M58 100C58 72 74 56 95 52M253 100C253 72 229 56 205 52"
            stroke="#fff"
            strokeOpacity="0.14"
            strokeDasharray="2 5"
            strokeLinecap="round"
          />
          {["M58 100C58 72 74 56 95 52", "M205 52C229 56 253 72 253 100"].map((p, i) => (
            <circle key={p} r="2.2" fill="#fff" filter={`url(#glow${id})`}>
              <animateMotion
                dur="3s"
                begin={`${i * 1.5}s`}
                repeatCount="indefinite"
                path={p}
                calcMode="spline"
                keyPoints="0;1"
                keyTimes="0;1"
                keySplines={SPLINE}
              />
              <animate
                attributeName="opacity"
                values="0;1;1;0"
                keyTimes="0;.15;.8;1"
                dur="3s"
                begin={`${i * 1.5}s`}
                repeatCount="indefinite"
              />
            </circle>
          ))}

          <rect x="100" y="24" width="100" height="180" rx="26" fill="#fff" opacity="0.14" filter={`url(#soft${id})`} />
          <rect x="93" y="48" width="2" height="14" rx="1" fill="#fff" fillOpacity="0.3" />
          <rect x="93" y="68" width="2" height="22" rx="1" fill="#fff" fillOpacity="0.3" />
          <rect x="205" y="60" width="2" height="26" rx="1" fill="#fff" fillOpacity="0.3" />
          <rect x="95" y="12" width="110" height="200" rx="24" fill="#090909" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.2" />
          <rect x="100" y="17" width="100" height="195" rx="20" fill={`url(#panel${id})`} fillOpacity="0.4" />

          <g>
            <A attr="opacity" v={[1, 1, 1, 0, 0, 1, 1]} t={[0, 0.47, 0.49, 0.55, 0.86, 0.93, 1]} dur={MD} />
            {GRID.map(({ x, y }, i) => (
              <rect key={i} x={x} y={y} width="20" height="20" rx="6" fill="#fff" fillOpacity={x === TAP.x && y === TAP.y ? 0.55 : 0.14}>
                {!(x === TAP.x && y === TAP.y) && (
                  <animate
                    attributeName="fill-opacity"
                    values=".14;.3;.14"
                    dur="3s"
                    begin={`${(i % 3) * 0.4 + Math.floor(i / 3) * 0.3}s`}
                    repeatCount="indefinite"
                  />
                )}
              </rect>
            ))}
            <Mark x={TAP.x + 4} y={TAP.y + 4.5} size={12} fill="#000" />
            <rect x="106" y="164" width="88" height="26" rx="11" fill="#fff" fillOpacity="0.07" stroke="#fff" strokeOpacity="0.08" />
            {[114, 136, 158, 180].map((x) => (
              <rect key={x} x={x - 4} y="170" width="14" height="14" rx="4.5" fill="#fff" fillOpacity="0.2" />
            ))}
          </g>

          <circle cx={TAP.x + 10} cy={TAP.y + 10} r="0" stroke="#fff" strokeWidth="1.2" opacity="0">
            <A attr="r" v={[0, 0, 3, 18, 18]} t={[0, 0.42, 0.425, 0.52, 1]} dur={MD} />
            <A attr="opacity" v={[0, 0, 0.9, 0, 0]} t={[0, 0.42, 0.425, 0.52, 1]} dur={MD} />
          </circle>
          <circle cx={TAP.x + 10} cy={TAP.y + 10} r="7" fill="#fff" opacity="0">
            <A attr="opacity" v={[0, 0, 0.35, 0, 0]} t={[0, 0.4, 0.43, 0.47, 1]} dur={MD} />
          </circle>

          <rect x={TAP.x} y={TAP.y} width="20" height="20" rx="6" fill="#111" stroke="#fff" strokeOpacity="0.15" opacity="0">
            <A attr="opacity" v={[0, 0, 1, 1, 1, 1, 0, 0]} t={APP} dur={MD} />
            <A attr="x" v={[TAP.x, TAP.x, TAP.x, 100, 100, TAP.x, TAP.x, TAP.x]} t={APP} dur={MD} />
            <A attr="y" v={[TAP.y, TAP.y, TAP.y, 17, 17, TAP.y, TAP.y, TAP.y]} t={APP} dur={MD} />
            <A attr="width" v={[20, 20, 20, 100, 100, 20, 20, 20]} t={APP} dur={MD} />
            <A attr="height" v={[20, 20, 20, 195, 195, 20, 20, 20]} t={APP} dur={MD} />
            <A attr="rx" v={[6, 6, 6, 20, 20, 6, 6, 6]} t={APP} dur={MD} />
          </rect>

          <g opacity="0">
            <A attr="opacity" v={[0, 0, 1, 1, 0, 0]} t={[0, 0.54, 0.6, 0.82, 0.86, 1]} dur={MD} />
            <Mark x={110} y={42} size={9} fill="#fff" />
            <path d="M124 46.5h30" stroke="#fff" strokeOpacity="0.7" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="186" cy="46" r="4.5" fill="#fff" fillOpacity="0.2" />
            <rect x="108" y="58" width="84" height="46" rx="9" fill={`url(#panel${id})`} stroke="#fff" strokeOpacity="0.12" />
            <path d="M116 68h26" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
            <path
              d="M116 96l12-9 10 4 12-12 12 6 22-13"
              stroke="#fff"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="90"
              filter={`url(#glow${id})`}
            >
              <A attr="stroke-dashoffset" v={[90, 90, 0, 0]} t={[0, 0.58, 0.72, 1]} dur={MD} />
            </path>
            {[0, 1, 2].map((i) => {
              const a = +(0.6 + i * 0.04).toFixed(2);
              return (
                <g key={i}>
                  <Move v={["14 0", "14 0", "0 0", "0 0"]} t={[0, a, a + 0.08, 1]} dur={MD} />
                  <A attr="opacity" v={[0, 0, 1, 1]} t={[0, a, a + 0.08, 1]} dur={MD} />
                  <circle cx="116" cy={120 + i * 18} r="5" fill="#fff" fillOpacity={0.5 - i * 0.12} />
                  <path d={`M126 ${117 + i * 18}h${44 - i * 8}`} stroke="#fff" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
                  <path d={`M126 ${123 + i * 18}h${28 - i * 4}`} stroke="#fff" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
                </g>
              );
            })}
          </g>

          <rect x="133" y="22" width="34" height="10" rx="5" fill="#000" stroke="#fff" strokeOpacity="0.12">
            <A attr="x" v={[133, 133, 104, 104, 133, 133]} t={ISLAND} dur={MD} />
            <A attr="y" v={[22, 22, 21, 21, 22, 22]} t={ISLAND} dur={MD} />
            <A attr="width" v={[34, 34, 92, 92, 34, 34]} t={ISLAND} dur={MD} />
            <A attr="height" v={[10, 10, 30, 30, 10, 10]} t={ISLAND} dur={MD} />
            <A attr="rx" v={[5, 5, 15, 15, 5, 5]} t={ISLAND} dur={MD} />
          </rect>
          <g opacity="0">
            <A attr="opacity" v={[0, 0, 1, 1, 0, 0]} t={[0, 0.1, 0.13, 0.31, 0.34, 1]} dur={MD} />
            <circle cx="117" cy="36" r="8" fill="#fff" filter={`url(#glow${id})`} />
            <Mark x={112} y={31.5} size={10} fill="#000" />
            <path d="M130 32.5h40" stroke="#fff" strokeOpacity="0.9" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M130 39.5h26" stroke="#fff" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
            <circle cx="184" cy="36" r="2" fill="#fff">
              <animate attributeName="opacity" values="1;.2;1" dur="0.8s" repeatCount="indefinite" />
            </circle>
          </g>

          <Chip x={30} y={100} w={56} d={APPLE} label="iOS" delay={0} id={id} />
          <Chip x={214} y={100} w={78} d={ANDROID} label="Android" delay={2} id={id} />
        </>
      )}
    </Art>
  );
}

export function LogoBadge({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const tile = { y: 12.9751, width: 68, height: 68, rx: 18, transform: "rotate(-11 0 12.9751)" };
  const streak = { rx: 54.4187, ry: 6.5 };
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden>
      <defs>
        <linearGradient id={`base${id}`} x1="10" y1="10" x2="70" y2="78" gradientUnits="userSpaceOnUse">
          <stop stopColor="#262626" />
          <stop offset="1" stopColor="#000000" />
        </linearGradient>
        <linearGradient id={`mark${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#bdbdbd" />
        </linearGradient>
        <filter id={`blur${id}`} x="-60" y="-60" width="200" height="200" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="15" />
        </filter>
        <clipPath id={`clip${id}`}>
          <rect {...tile} />
        </clipPath>
      </defs>
      <g clipPath={`url(#clip${id})`}>
        <rect {...tile} fill={`url(#base${id})`} />
        <ellipse
          cx="23.6153"
          cy="28.3954"
          {...streak}
          transform="rotate(-46.1477 23.6153 28.3954)"
          fill="#fff"
          opacity="0.32"
          filter={`url(#blur${id})`}
        />
        <ellipse
          cx="58.7325"
          cy="62.3175"
          {...streak}
          transform="rotate(-46.1477 58.7325 62.3175)"
          fill="#fff"
          opacity="0.2"
          filter={`url(#blur${id})`}
        />
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values="-80 -80;-80 -80;80 80"
            keyTimes="0;.6;1"
            dur="5s"
            repeatCount="indefinite"
            calcMode="spline"
            keySplines={`0 0 1 1;${SPLINE}`}
          />
          <ellipse
            cx="40"
            cy="40"
            rx="54"
            ry="5"
            transform="rotate(-46.1477 40 40)"
            fill="#fff"
            opacity="0.35"
            filter={`url(#blur${id})`}
          />
        </g>
        <g transform="rotate(-11 40 40)">
          <Mark x={22} y={24.05} size={36} fill={`url(#mark${id})`} />
        </g>
      </g>
      <rect
        x="1.17244"
        y="13.7659"
        width="66"
        height="66"
        rx="17"
        transform="rotate(-11 1.17244 13.7659)"
        stroke="#fff"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
    </svg>
  );
}
