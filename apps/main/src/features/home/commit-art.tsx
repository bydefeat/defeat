import { useLayoutEffect, useRef, useState, type ReactNode, type SVGProps } from "react";
import { useTranslation } from "react-i18next";
import { TECH } from "~/config/tech";
import { A, Art, Mark, Move, SPLINE } from "~/features/hero/service-art";
import type { Messages } from "~/lib/i18n";

const W = "#fff";
const PANEL = { fill: "#101010", stroke: W, strokeOpacity: 0.13 };

function useMock() {
  const { t } = useTranslation();
  return (k: keyof Messages["commit"]["mock"]) => t(`commit.mock.${k}`);
}

function useTextWidth(text: string, size: number) {
  const ref = useRef<SVGTextElement>(null);
  const [w, setW] = useState(text.length * size * 0.56);
  useLayoutEffect(() => {
    const measure = () => ref.current && setW(ref.current.getComputedTextLength());
    measure();
    void document.fonts?.ready.then(measure);
  }, [text, size]);
  return [ref, w] as const;
}

type TextProps = Omit<SVGProps<SVGTextElement>, "ref" | "children">;

function Fit({ max, children, fontSize = 9, ...props }: TextProps & { max: number; children: string; fontSize?: number }) {
  const [ref, w] = useTextWidth(children, fontSize);
  return (
    <text ref={ref} fontSize={fontSize} fill={W} {...props} {...(w > max && { textLength: max, lengthAdjust: "spacingAndGlyphs" })}>
      {children}
    </text>
  );
}

function Pill({
  x,
  y,
  label,
  size = 9,
  h = 22,
  pad = 10,
  lead = 0,
  max = 200,
  align = "start",
  light,
  children,
}: {
  x: number;
  y: number;
  label: string;
  size?: number;
  h?: number;
  pad?: number;
  lead?: number;
  max?: number;
  align?: "start" | "middle" | "end";
  light?: boolean;
  children?: (left: number, cy: number) => ReactNode;
}) {
  const [ref, measured] = useTextWidth(label, size);
  const tw = Math.min(measured, max);
  const total = pad * 2 + lead + tw;
  const left = align === "start" ? x : align === "middle" ? x - total / 2 : x - total;
  const cy = y + h / 2;
  return (
    <g>
      <rect x={left} y={y} width={total} height={h} rx={h / 2} fill={light ? W : "#0b0b0b"} stroke={W} strokeOpacity={light ? 0 : 0.35} />
      {children?.(left, cy)}
      <text
        ref={ref}
        x={left + pad + lead}
        y={cy + size * 0.36}
        fontSize={size}
        fontWeight="600"
        fill={light ? "#000" : W}
        {...(measured > max && { textLength: max, lengthAdjust: "spacingAndGlyphs" })}
      >
        {label}
      </text>
    </g>
  );
}

function Check({ x, y, r = 6, dark }: { x: number; y: number; r?: number; dark?: boolean }) {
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

function FileCard({ kind, id }: { kind: "code" | "docs" | "key"; id: string }) {
  return (
    <g filter={`url(#glow${id})`}>
      <path d="M-13 -17h18l8 8v26h-26z" fill="#151515" stroke={W} strokeOpacity="0.75" strokeLinejoin="round" />
      <path d="M5 -17v8h8" stroke={W} strokeOpacity="0.75" fill="none" strokeLinejoin="round" />
      {kind === "code" && (
        <path d="M-5 -1l-4 4 4 4M3 -1l4 4-4 4" stroke={W} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      )}
      {kind === "docs" &&
        [0, 1, 2].map((i) => (
          <rect key={i} x="-8" y={-3 + i * 5} width={i === 2 ? 10 : 16} height="2" rx="1" fill={W} fillOpacity="0.65" />
        ))}
      {kind === "key" && (
        <g stroke={W} strokeWidth="1.3" fill="none" strokeLinecap="round">
          <circle cx="-3" cy="3" r="3.5" />
          <path d="M0.5 3h7m-2 0v3" />
        </g>
      )}
    </g>
  );
}

const HD = 6;
const ARC = "M112 58 C132 8 168 8 188 58";

export function HandoverArt() {
  const m = useMock();
  return (
    <Art freezeAt={1.4}>
      {(id) => (
        <>
          <path d={ARC} stroke={W} strokeOpacity="0.18" strokeDasharray="2 5" strokeLinecap="round">
            <animate attributeName="stroke-dashoffset" values="0;-14" dur="0.8s" repeatCount="indefinite" />
          </path>
          {(["code", "docs", "key"] as const).map((kind, i) => (
            <g key={kind} opacity="0">
              <animateMotion
                path={ARC}
                dur={`${HD}s`}
                begin={`${i * 2}s`}
                repeatCount="indefinite"
                keyPoints="0;1;1"
                keyTimes="0;.4;1"
                calcMode="spline"
                keySplines={`${SPLINE};0 0 1 1`}
              />
              <animate
                attributeName="opacity"
                values="0;1;1;0;0"
                keyTimes="0;.05;.36;.4;1"
                dur={`${HD}s`}
                begin={`${i * 2}s`}
                repeatCount="indefinite"
              />
              <animateTransform
                attributeName="transform"
                type="scale"
                additive="sum"
                values="0.7;1;0.7;0.7"
                keyTimes="0;.2;.4;1"
                dur={`${HD}s`}
                begin={`${i * 2}s`}
                repeatCount="indefinite"
              />
              <FileCard kind={kind} id={id} />
            </g>
          ))}
          <rect x="30" y="42" width="64" height="64" rx="18" fill={`url(#panel${id})`} stroke={W} strokeOpacity="0.25" />
          <g fill={W}>
            <Mark x={48} y={58} size={28} />
          </g>
          <text x="62" y="124" textAnchor="middle" fill={W} fillOpacity="0.45" fontSize="8.5" fontWeight="600" letterSpacing="0.6">
            DEFEAT
          </text>
          <circle cx="238" cy="74" r="44" fill={`url(#halo${id})`} />
          <rect x="206" y="42" width="64" height="64" rx="18" fill="#121212" stroke={W} strokeOpacity="0.3">
            <animate attributeName="stroke-opacity" values=".3;1;.3" keyTimes="0;.08;1" dur="2s" begin="2.4s" repeatCount="indefinite" />
          </rect>
          <circle cx="238" cy="66" r="8" fill={W} fillOpacity="0.85" />
          <path d="M224 91a14 12 0 0 1 28 0z" fill={W} fillOpacity="0.85" />
          <Check x={266} y={46} r={8} />
          <Fit x={238} y={124} textAnchor="middle" fillOpacity="0.8" fontSize={8.5} fontWeight="600" max={70}>
            {m("you")}
          </Fit>
          <Pill x={150} y={84} label={m("done")} size={8.5} h={20} lead={12} align="middle" max={88}>
            {(left, cy) => <Check x={left + 13} y={cy} r={5} />}
          </Pill>
          <rect x="30" y="144" width="240" height="32" rx="11" {...PANEL} />
          <g stroke={W} strokeOpacity="0.7" fill="none" strokeLinecap="round">
            <circle cx="47" cy="160" r="5" />
            <path d="M52 160h10m-3 0v3.5m-3.5-3.5v2.5" />
          </g>
          <Fit x={70} y={163.5} fillOpacity="0.55" fontSize={9.5} max={110}>
            {m("owner")}
          </Fit>
          <Pill x={262} y={150} label={m("you")} size={9} h={20} lead={12} align="end" max={80} light>
            {(left, cy) => (
              <g>
                <circle cx={left + 13} cy={cy - 1.6} r="2.6" fill="#000" />
                <path d={`M${left + 8.6} ${cy + 5}a4.4 3.6 0 0 1 8.8 0z`} fill="#000" />
              </g>
            )}
          </Pill>
        </>
      )}
    </Art>
  );
}

const QD = 5.5;
const ROWS = [
  [58, 34, 22],
  [46, 40, 18],
  [66, 28, 26],
  [38, 30, 20],
];

export function QuoteArt() {
  const m = useMock();
  return (
    <Art freezeAt={4}>
      {(id) => (
        <>
          <rect x="14" y="60" width="74" height="48" rx="12" {...PANEL} />
          {[46, 54, 30].map((w, i) => (
            <rect key={i} x="25" y={72 + i * 8} width={w} height="3" rx="1.5" fill={W} fillOpacity={i ? 0.3 : 0.65} />
          ))}
          <path d="M26 107.5l-5 8 12-8" fill="#101010" stroke={W} strokeOpacity="0.13" strokeLinejoin="round" />
          <circle r="2.5" fill={W} filter={`url(#glow${id})`}>
            <animateMotion path="M90 84 H112" dur="1.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.2;.8;1" dur="1.4s" repeatCount="indefinite" />
          </circle>
          <path d="M90 84 H112" stroke={W} strokeOpacity="0.25" strokeDasharray="2 4" strokeLinecap="round" />
          <g transform="rotate(-4 186 100)">
            <rect x="116" y="30" width="140" height="142" rx="12" fill="#121212" stroke={W} strokeOpacity="0.22" />
            <Fit x={130} y={51} fontSize={10} fontWeight="700" max={112}>
              {m("detail")}
            </Fit>
            <rect x="130" y="58" width="36" height="2" rx="1" fill={W} fillOpacity="0.25" />
            {ROWS.map(([a, b, c], i) => {
              const at = 0.08 + i * 0.1;
              return (
                <g key={i} opacity="0">
                  <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, at, at + 0.06, 0.92, 1]} dur={QD} />
                  <rect x="130" y={72 + i * 15} width={a} height="3.5" rx="1.75" fill={W} fillOpacity="0.55" />
                  <rect x="130" y={78 + i * 15} width={b} height="2.5" rx="1.25" fill={W} fillOpacity="0.2" />
                  <rect x={242 - c} y={72 + i * 15} width={c} height="3.5" rx="1.75" fill={W} fillOpacity="0.75" />
                </g>
              );
            })}
            <rect x="130" y="135" width="112" height="1" fill={W} fillOpacity="0.15" />
            <g opacity="0">
              <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, 0.5, 0.56, 0.92, 1]} dur={QD} />
              <Fit x={130} y={154} fontSize={9.5} fontWeight="700" max={62}>
                {m("quote")}
              </Fit>
              <rect x="200" y="147" width="42" height="7" rx="3.5" fill={W} />
            </g>
            <g opacity="0">
              <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, 0.6, 0.64, 0.92, 1]} dur={QD} />
              <circle
                cx="226"
                cy="112"
                r="15"
                fill="#121212"
                stroke={W}
                strokeOpacity="0.8"
                strokeDasharray="3 2.4"
                filter={`url(#glow${id})`}
              >
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="0 226 112"
                  to="360 226 112"
                  dur="8s"
                  repeatCount="indefinite"
                />
              </circle>
              <Check x={226} y={112} r={8} />
            </g>
          </g>
          <Pill x={286} y={12} label={m("days")} size={9} h={24} lead={16} align="end" max={90}>
            {(left, cy) => (
              <g>
                <circle cx={left + 16} cy={cy} r="5.5" stroke={W} strokeOpacity="0.85" fill="none" />
                <path d={`M${left + 16} ${cy}v-3.5`} stroke={W} strokeLinecap="round">
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from={`0 ${left + 16} ${cy}`}
                    to={`360 ${left + 16} ${cy}`}
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </path>
              </g>
            )}
          </Pill>
          <Pill x={14} y={148} label={m("free")} size={8.5} h={24} max={92} light />
        </>
      )}
    </Art>
  );
}

const AD = 7.5;
const SEG = 232 / 3;

export function AgileArt() {
  const m = useMock();
  const cycle = [m("plan"), m("review"), m("release")];
  return (
    <Art freezeAt={4.6}>
      {(id) => (
        <>
          {cycle.map((c, i) => {
            const x = 20 + i * 92;
            const active = cycle.map((_, j) => (j === i ? 1 : 0));
            return (
              <g key={i}>
                <rect x={x} y="24" width="76" height="26" rx="13" fill={W} fillOpacity="0.04" stroke={W} strokeOpacity="0.22">
                  <animate
                    attributeName="fill-opacity"
                    values={active.map((a) => (a ? 1 : 0.04)).join(";")}
                    dur={`${AD}s`}
                    calcMode="discrete"
                    repeatCount="indefinite"
                  />
                </rect>
                <Fit x={x + 38} y={40.2} textAnchor="middle" fontSize={9} fontWeight="600" max={62}>
                  {c}
                </Fit>
                <rect x={x} y="24" width="76" height="26" rx="13" fill="none">
                  <animate
                    attributeName="fill"
                    values={active.map((a) => (a ? "#fff" : "none")).join(";")}
                    dur={`${AD}s`}
                    calcMode="discrete"
                    repeatCount="indefinite"
                  />
                  <animate attributeName="fill-opacity" values="0" dur={`${AD}s`} repeatCount="indefinite" />
                </rect>
                <g opacity="0">
                  <animate
                    attributeName="opacity"
                    values={active.map((a) => (a ? 1 : 0)).join(";")}
                    dur={`${AD}s`}
                    calcMode="discrete"
                    repeatCount="indefinite"
                  />
                  <rect x={x} y="24" width="76" height="26" rx="13" fill={W} />
                  <Fit x={x + 38} y={40.2} textAnchor="middle" fontSize={9} fontWeight="700" fill="#000" max={62}>
                    {c}
                  </Fit>
                </g>
                {i < 2 && (
                  <path
                    d={`M${x + 80} 37h8m-3-3l3 3-3 3`}
                    stroke={W}
                    strokeOpacity="0.45"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </g>
            );
          })}
          <rect x="18" y="68" width="264" height="104" rx="14" fill="#0e0e0e" stroke={W} strokeOpacity="0.12" />
          {[0, 1, 2].map((i) => {
            const x0 = 34 + i * SEG;
            const at = (((i + 1) * SEG - 3) / 232) * 0.9;
            return (
              <g key={i}>
                <Fit x={x0} y={90} fillOpacity="0.6" fontSize={8.5} fontWeight="600" max={SEG - 10}>
                  {`${m("sprint")} ${i + 1}`}
                </Fit>
                <rect x={x0} y="98" width={SEG - 8} height="18" rx="5" fill={W} fillOpacity="0.05" />
                {[0, 1, 2].map((k) => (
                  <rect key={k} x={x0 + 5 + k * 22} y="105" width={[16, 12, 14][(i + k) % 3]} height="4" rx="2" fill={W} fillOpacity="0.28">
                    <A
                      attr="fill-opacity"
                      v={[0.28, 0.28, 0.85, 0.85, 0.28]}
                      t={[0, at - 0.06 + k * 0.015, at - 0.04 + k * 0.015, 0.95, 1]}
                      dur={AD}
                    />
                  </rect>
                ))}
              </g>
            );
          })}
          <rect x="34" y="132" width="232" height="3" rx="1.5" fill={W} fillOpacity="0.1" />
          <rect x="34" y="132" height="3" rx="1.5" fill={W} filter={`url(#glow${id})`}>
            <A attr="width" v={[0, 232, 232]} t={[0, 0.9, 1]} dur={AD} />
          </rect>
          {[0, 1, 2].map((i) => {
            const x = 34 + (i + 1) * SEG - 3;
            const at = ((x - 34) / 232) * 0.9;
            return (
              <g key={i}>
                <rect
                  x={x - 4.5}
                  y="129"
                  width="9"
                  height="9"
                  rx="2"
                  transform={`rotate(45 ${x} 133.5)`}
                  fill="#0e0e0e"
                  stroke={W}
                  strokeOpacity="0.5"
                >
                  <A attr="fill" v={["#0e0e0e", "#0e0e0e", "#fff", "#fff"]} t={[0, at, at + 0.02, 1]} dur={AD} />
                </rect>
                <Fit x={x} y={156} textAnchor="middle" fillOpacity="0.5" fontSize={8} max={SEG - 12}>
                  {m("demo")}
                </Fit>
              </g>
            );
          })}
          <circle cy="133.5" r="5" fill={W} filter={`url(#glow${id})`}>
            <A attr="cx" v={[34, 266, 266]} t={[0, 0.9, 1]} dur={AD} />
          </circle>
        </>
      )}
    </Art>
  );
}

function Slab({ cx, cy, id, lit }: { cx: number; cy: number; id: string; lit?: boolean }) {
  const top = `M${cx} ${cy - 22}L${cx + 44} ${cy}L${cx} ${cy + 22}L${cx - 44} ${cy}Z`;
  const left = `M${cx - 44} ${cy}L${cx} ${cy + 22}L${cx} ${cy + 34}L${cx - 44} ${cy + 12}Z`;
  const right = `M${cx + 44} ${cy}L${cx} ${cy + 22}L${cx} ${cy + 34}L${cx + 44} ${cy + 12}Z`;
  return (
    <g>
      <path d={left} fill="#0c0c0c" stroke={W} strokeOpacity="0.28" strokeLinejoin="round" />
      <path d={right} fill="#171717" stroke={W} strokeOpacity="0.28" strokeLinejoin="round" />
      <path d={top} fill={lit ? `url(#panel${id})` : "#1c1c1c"} stroke={W} strokeOpacity={lit ? 0.75 : 0.3} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={cx + 12 + i * 9} cy={cy + 23 - i * 4.5} r="1.6" fill={W}>
          <animate attributeName="opacity" values="1;.2;1" dur={`${0.8 + ((i + cy) % 3) * 0.35}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <path d={`M${cx - 38} ${cy + 8}l26 13`} stroke={W} strokeOpacity="0.25" strokeLinecap="round" />
      <path d={`M${cx - 38} ${cy + 13}l18 9`} stroke={W} strokeOpacity="0.15" strokeLinecap="round" />
    </g>
  );
}

const SD = 6;

export function SetupArt() {
  const m = useMock();
  return (
    <Art freezeAt={4.4}>
      {(id) => (
        <>
          <rect x="14" y="20" width="132" height="152" rx="14" {...PANEL} />
          {[0, 1, 2].map((i) => {
            const at = 0.12 + i * 0.18;
            const y = 44 + i * 28;
            return (
              <g key={i}>
                <circle cx="32" cy={y} r="7" fill="none" stroke={W} strokeOpacity="0.3" />
                <g opacity="0">
                  <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, at, at + 0.04, 0.94, 1]} dur={SD} />
                  <Check x={32} y={y} r={7} />
                </g>
                <Fit x={46} y={y + 3} fillOpacity="0.85" fontSize={9} fontWeight="600" max={58}>
                  {`${m("step")} ${i + 1}`}
                </Fit>
                <rect x={110} y={y - 1.5} width={[24, 18, 22][i]} height="3" rx="1.5" fill={W} fillOpacity="0.2" />
              </g>
            );
          })}
          <Fit x={26} y={137} fillOpacity="0.5" fontSize={8.5} max={108}>
            {m("deploy")}
          </Fit>
          <rect x="26" y="146" width="108" height="5" rx="2.5" fill={W} fillOpacity="0.1" />
          <rect x="26" y="146" height="5" rx="2.5" fill={W} filter={`url(#glow${id})`}>
            <A attr="width" v={[0, 108, 108, 0]} t={[0, 0.66, 0.94, 1]} dur={SD} />
          </rect>
          <circle r="2.2" fill={W} filter={`url(#glow${id})`}>
            <animateMotion path="M150 96 H174" dur="1.2s" repeatCount="indefinite" />
          </circle>
          <path d="M150 96 H174" stroke={W} strokeOpacity="0.25" strokeDasharray="2 4" />
          <ellipse cx="226" cy="146" rx="56" ry="13" fill={W} fillOpacity="0.07" filter={`url(#soft${id})`} />
          <Slab cx={226} cy={118} id={id} />
          <Slab cx={226} cy={92} id={id} />
          <g>
            <Move v={["0 -34", "0 -34", "0 0", "0 0", "0 -34"]} t={[0, 0.5, 0.66, 0.94, 1]} dur={SD} />
            <Slab cx={226} cy={66} id={id} lit />
            <g fill={W} transform="translate(226 66) matrix(1 .5 -1 .5 0 0) rotate(-45) scale(0.05) translate(-249.75 -249.88)">
              <Mark x={0} y={0} size={499.5} />
            </g>
          </g>
          <g opacity="0">
            <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, 0.68, 0.74, 0.94, 1]} dur={SD} />
            <Pill x={226} y={160} label={m("ready")} size={8.5} h={22} lead={12} align="middle" max={110}>
              {(left, cy) => <circle cx={left + 13} cy={cy} r="3.5" fill={W} filter={`url(#glow${id})`} />}
            </Pill>
          </g>
        </>
      )}
    </Art>
  );
}

const UD = 6;

export function SupportArt() {
  const m = useMock();
  return (
    <Art freezeAt={4.8}>
      {() => (
        <>
          <rect x="34" y="14" width="232" height="164" rx="14" {...PANEL} />
          <path d="M54 26l9 3.5v6c0 5-4 8.5-9 10-5-1.5-9-5-9-10v-6z" fill="none" stroke={W} strokeOpacity="0.85" strokeLinejoin="round" />
          <path d="M50.5 35.5l2.5 2.5 4.5-4.5" stroke={W} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Fit x={72} y={39} fontSize={10} fontWeight="700" max={150}>
            {m("support")}
          </Fit>
          <circle cx="250" cy="35" r="3.5" fill={W}>
            <animate attributeName="opacity" values="1;.3;1" dur="1.6s" repeatCount="indefinite" />
          </circle>
          <rect x="34" y="52" width="232" height="1" fill={W} fillOpacity="0.08" />
          <rect x="48" y="64" width="128" height="34" rx="10" fill={W} fillOpacity="0.06" stroke={W} strokeOpacity="0.12" />
          <g stroke={W} strokeOpacity="0.85" fill="none" strokeLinecap="round">
            <ellipse cx="64" cy="82" rx="5" ry="6.5" />
            <path d="M59 79h-3m3 6h-3m13-6h3m-3 6h3m-8-9.5v-2" />
          </g>
          <rect x="78" y="74" width="84" height="3" rx="1.5" fill={W} fillOpacity="0.5" />
          <rect x="78" y="83" width="58" height="3" rx="1.5" fill={W} fillOpacity="0.25" />
          <g>
            <A attr="opacity" v={[0, 0, 1, 1, 0, 0]} t={[0, 0.12, 0.16, 0.4, 0.44, 1]} dur={UD} />
            <rect x="200" y="108" width="52" height="24" rx="12" fill={W} fillOpacity="0.1" />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={214 + i * 12} cy="120" r="2.6" fill={W}>
                <animate attributeName="opacity" values=".25;1;.25" dur="0.9s" begin={`${i * 0.15}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </g>
          <g opacity="0">
            <A attr="opacity" v={[0, 0, 1, 1, 0]} t={[0, 0.44, 0.5, 0.94, 1]} dur={UD} />
            <Move v={["0 8", "0 8", "0 0", "0 0", "0 0"]} t={[0, 0.44, 0.52, 0.94, 1]} dur={UD} />
            <Pill x={252} y={106} label={m("fixed")} size={9.5} h={28} pad={11} lead={14} align="end" max={150} light>
              {(left, cy) => <Check x={left + 15} y={cy} r={7} dark />}
            </Pill>
          </g>
          <rect x="48" y="150" width="204" height="16" rx="8" fill={W} fillOpacity="0.04" stroke={W} strokeOpacity="0.1" />
          <rect x="58" y="156.5" width="70" height="3" rx="1.5" fill={W} fillOpacity="0.2" />
          <circle cx="240" cy="158" r="4" fill={W} fillOpacity="0.5" />
        </>
      )}
    </Art>
  );
}

const COLS = 9;
const LINES = 5;
const PITCH = 120;
const TILE = 96;
const LOGOS: Record<string, number> = {
  "2,0": 0,
  "3,0": 2,
  "6,0": 1,
  "1,1": 4,
  "6,1": 3,
  "7,1": 13,
  "2,2": 7,
  "6,2": 11,
  "1,3": 14,
  "3,3": 15,
  "5,3": 16,
  "7,3": 12,
  "2,4": 17,
  "4,4": 8,
  "6,4": 5,
};
const STYLE = `@keyframes stk-float{0%,100%{transform:translateZ(56px)}50%{transform:translateZ(70px)}}@keyframes stk-breathe{0%,100%{opacity:.22}50%{opacity:.4}}@keyframes stk-lift{0%,76%,100%{transform:translateZ(0)}83%,91%{transform:translateZ(18px)}}@media (prefers-reduced-motion:reduce){.stk *{animation:none!important}}`;
const FACE =
  "absolute rounded-[18px] bg-[linear-gradient(155deg,#202020,#121212_60%)] ring-1 ring-inset ring-white/10 shadow-[0_8px_0_#090909,0_8px_0_1px_rgb(255_255_255/.06),0_24px_30px_rgb(0_0_0/.75)]";

export function StackArt() {
  const cx = (COLS * PITCH - (PITCH - TILE)) / 2;
  const cy = (LINES * PITCH - (PITCH - TILE)) / 2;
  const big = TILE * 1.6;
  return (
    <div
      aria-hidden
      className="stk relative mx-auto h-64 w-full overflow-hidden [mask-image:radial-gradient(closest-side,#000_60%,transparent)] sm:h-[400px] lg:h-[440px]"
    >
      <style>{STYLE}</style>
      <div className="absolute top-1/2 left-1/2 size-0 scale-[.4] [perspective:2600px] sm:scale-[.7] lg:scale-100">
        <div
          className="relative [transform-style:preserve-3d]"
          style={{ width: cx * 2, height: cy * 2, translate: "-50% -44%", transform: "rotateX(52deg) rotateZ(15deg)" }}
        >
          {Array.from({ length: COLS * LINES }, (_, i) => {
            const c = i % COLS;
            const r = Math.floor(i / COLS);
            const k = LOGOS[`${c},${r}`];
            const tech = k === undefined ? undefined : TECH[k];
            return (
              <div
                key={i}
                className={FACE}
                style={{
                  left: c * PITCH,
                  top: r * PITCH,
                  width: TILE,
                  height: TILE,
                  ...(tech && { animation: `stk-lift 9s ${-((i * 2.3) % 9)}s ease-in-out infinite` }),
                }}
              >
                {tech && (
                  <img
                    src={`/tech/${tech[0]}.svg`}
                    alt=""
                    className="absolute inset-1/4 size-1/2 object-contain"
                    style={{ filter: `drop-shadow(0 0 10px ${tech[2]}99)` }}
                  />
                )}
              </div>
            );
          })}
          <div
            className="absolute rounded-full bg-white blur-3xl"
            style={{
              left: cx - 100,
              top: cy - 100,
              width: 200,
              height: 200,
              animation: "stk-breathe 5s ease-in-out infinite",
              opacity: 0.3,
            }}
          />
          <div
            className="absolute rounded-[30px] bg-[linear-gradient(150deg,#3a3a3a,#161616_70%)] ring-2 ring-white/85 shadow-[0_12px_0_#1c1c1c,0_12px_0_2px_rgb(255_255_255/.25),0_0_60px_rgb(255_255_255/.35)]"
            style={{
              left: cx - big / 2,
              top: cy - big / 2,
              width: big,
              height: big,
              transform: "translateZ(56px)",
              animation: "stk-float 5s ease-in-out infinite",
            }}
          >
            <svg viewBox="0 0 499.5 499.5" className="absolute inset-[24%] drop-shadow-[0_0_14px_rgb(255_255_255/.7)]" fill="#fff">
              <Mark x={0} y={0} size={499.5} />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
