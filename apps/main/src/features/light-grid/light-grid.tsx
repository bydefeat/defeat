import { useEffect, useRef, useState, type RefObject } from "react";
import {
  CanvasTexture,
  DataTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  RedFormat,
  Scene,
  ShaderMaterial,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
  type IUniform,
} from "three";

const MARK_SVG = `<svg width="500" height="500" viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
<path d="M230.74 28.45 L279.01 28.45 C400.79 28.45 499.5 127.59 499.5 249.87 C499.5 372.16 400.79 471.3 279.01 471.3 L34.58 471.3 C15.48 471.3 0 455.82 0 436.72 C0 417.62 15.48 402.14 34.58 402.14 L279.01 402.14 C358.86 402.14 423.59 333.97 423.59 249.87 C423.59 165.78 358.86 97.61 279.01 97.61 L230.74 97.61 C211.64 97.61 196.16 82.13 196.16 63.03 C196.16 43.93 211.64 28.45 230.74 28.45 Z" fill="#111"/>
<path d="M170.52 153.14 L284.08 153.14 C303.18 153.14 318.66 168.62 318.66 187.72 C318.66 206.82 303.18 222.3 284.08 222.3 L170.52 222.3 C151.42 222.3 135.94 206.82 135.94 187.72 C135.94 168.62 151.42 153.14 170.52 153.14 Z" fill="#111"/>
<path d="M104.24 277.45 L284.08 277.45 C303.18 277.45 318.66 292.93 318.66 312.03 C318.66 331.13 303.18 346.61 284.08 346.61 L104.24 346.61 C85.14 346.61 69.66 331.13 69.66 312.03 C69.66 292.93 85.14 277.45 104.24 277.45 Z" fill="#111"/>
</svg>`;

const CONFIG = {
  SEED: 916,
  RING: 0.45,
  SPREAD: 0.9,
  SPIN: 0.05,
  EVOLVE: 0.141,
  THIN_F: 9,
  HAIR_F: 48,
  BODY: 1.48,
  HAIR: 3,
  SHARP: 4.5,
  REACH: 0.75,
  LONG: 0.56,
  GLOW: 1.55,
  GLOW_R: 0.07,
  SHADOW: 1.48,
  EXPOSURE: 2.17,
  GAMMA: 1.1,
  DOTS: 1.8,
  SETTLE: 0.5,
  OPEN: 1.6,
  IDLE: 0.015,
  HAZE: 0.06,
  MOTE_DENSITY: 0.016,
  DRIFT: 1.2,
  MOTE_GAIN: 1.5,
  FILL: 0.035,
  RIM: 0.8,
  RIM_W: 0.9,
  VIGNETTE: 0.5,
  GRAIN: 0.022,
  MARGIN: 0.035,
};

const FLIP_RATE = 14;
const DIR_SPEED = 0.3;
const DIR_WOBBLE = 0.22;
const STIR_RADIUS = 120;
const TRAIL_LIFE = 1.1;
const RIPPLE_SPEED = 900;
const PAD = 0.14;
const NPTS = 16;
const NRIP = 8;
const TRAIL_STEP = 8;

const FONT = '"Geist Variable", sans-serif';
const CELL_ASPECT = 0.6;
const MARK_MAX_WIDTH = 0.42;
const DPR_MAX = 1.5;
let held = false;
export const holdGrid = (on: boolean) => {
  held = on;
  document.documentElement.toggleAttribute("data-hold", on);
};
const LIGHT_DOWNSCALE = { normal: 2, small: 3, smallScreen: 600 };
const MASK_SIZE = 512;
const BLUR_RADIUS = 11;
const SDF_SIZE = 384;

const PHRASE = "DEFEAT.VN  ";

const DIGITS = "0123456789";
const GLYPHS = [...new Set([" ", ...DIGITS.split(""), "·", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ@.+#*<>[]=_-/|\\:".split("")])];

const INTRO_END = CONFIG.SETTLE + CONFIG.OPEN + 1;
const TIME_WRAP = 12 * 3600;

const DEFINES: Record<string, string> = {
  ...Object.fromEntries(Object.entries(CONFIG).map(([k, v]) => [k, Number(v).toFixed(4)])),
  DIGIT0: GLYPHS.indexOf("0").toFixed(1),
  DOT: GLYPHS.indexOf("·").toFixed(1),
  NPTS: String(NPTS),
  NRIP: String(NRIP),
};

type Settings = {
  markSize: number;
  cell: number;
  speed: number;
  brightness: number;
  interactive: boolean;
  fps: number;
  paused: boolean;
};

const defaultSettings = (): Settings => ({
  markSize: 0.2,
  cell: 12,
  speed: 1,
  brightness: 1,
  interactive: true,
  fps: 60,
  paused: false,
});

const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p + SEED * .1237, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}`;

const COMMON = `
uniform vec2 uRes;
uniform float uMarkSize, uMark;
vec2 Pof(vec2 frag){ return (frag / uRes - .5) * vec2(uRes.x / uRes.y, 1.); }
vec2 markUV(vec2 p){ return p / uMarkSize + .5; }
float inBox(vec2 m){ return step(0., m.x) * step(m.x, 1.) * step(0., m.y) * step(m.y, 1.); }`;

const LIGHT_FRAG =
  NOISE +
  COMMON +
  `
uniform sampler2D tSoft;
uniform float uT, uDir;
float soft(vec2 p){ vec2 m = markUV(p); return texture2D(tSoft, m).r * inBox(m); }
void main(){
  vec2 p = Pof(gl_FragCoord.xy);
  float r = length(p) + 1e-4;
  vec2 dir0 = p / r;

  float da = atan(dir0.y, dir0.x) - uDir;
  da = atan(sin(da), cos(da));
  float cone = mix(RING, 1., exp(-da * da / (SPREAD * SPREAD)));

  float sa = uT * SPIN;
  vec2 dir = mat2(cos(sa), -sin(sa), sin(sa), cos(sa)) * dir0;
  float tt = uT * EVOLVE;
  float body = smoothstep(.25, 1., vn(dir * 2.2 + vec2(3.1, 7.7) + tt));
  float thin = pow(vn(dir * THIN_F + vec2(11., 2.) - tt * vec2(.7, 1.)), SHARP);
  float hair = pow(vn(dir * HAIR_F + vec2(5., 19.) + tt * vec2(.4, -.8)), SHARP * 2.);
  float len = .3 + LONG * pow(vn(dir * 2.5 + vec2(1.) + tt * .3), 1.6);
  float rays = (body * BODY + thin + hair * HAIR) * exp(-r / (REACH * len)) * cone;

  float acc = 0.;
  for (int i = 0; i < 20; i++) acc += soft(p * (1. - (float(i) + .5) / 20.));
  float T = clamp(1. - acc / 20. * SHADOW * uMark, 0., 1.);
  gl_FragColor = vec4(vec3(rays * T + GLOW * exp(-r / GLOW_R)), 1.);
}`;

const GRID_FRAG =
  NOISE +
  COMMON +
  `
uniform sampler2D tLight, tDist, tAtlas;
uniform float uMarkPx, uMarginPx;
float distPx(vec2 frag){ vec2 mu = markUV(Pof(frag)); return inBox(mu) > 0. ? texture2D(tDist, mu).r * uMarkPx : 1e4; }
uniform vec2 uCellPx, uGrid, uGridOffset;
uniform float uT, uTs, uStep, uGrain, uBright, uAtlasN, uPhraseLen, uStirR, uRipSpeed, uEdge, uRise, uBand;
uniform float uPhrase[32];
uniform vec3 uPts[NPTS], uRip[NRIP];

vec2 inCell;
float glyph(float idx){ return idx < .5 ? 0. : texture2D(tAtlas, vec2((idx + inCell.x) / uAtlasN, inCell.y)).r; }
float tone(float v){ return pow(1. - exp(-max(v, 0.) * EXPOSURE), GAMMA); }
float lightAt(vec2 frag){ return tone(texture2D(tLight, frag / uRes).r); }
float randGlyph(vec2 c, float k){ return 1. + floor(hash(c * 1.31 + k) * (uAtlasN - 1.)); }
float phraseAt(vec2 c){
  float off = floor(hash(vec2(c.y, 3.)) * uPhraseLen);
  return uPhrase[int(mod(c.x + off, uPhraseLen))];
}

void main(){
  vec2 frag = gl_FragCoord.xy;
  vec2 gfrag = frag - uGridOffset;
  vec2 cid = floor(gfrag / uCellPx);
  vec2 cc = (cid + .5) * uCellPx + uGridOffset;
  inCell = fract(gfrag / uCellPx);

  float stir = 0.;
  for (int i = 0; i < NPTS; i++) {
    vec3 q = uPts[i];
    if (q.z <= 0.) continue;
    stir = max(stir, q.z * (1. - smoothstep(uStirR * .25, uStirR, length(cc - q.xy))));
  }
  float ripple = 0.;
  for (int i = 0; i < NRIP; i++) {
    vec3 q = uRip[i];
    float age = uT - q.z;
    if (q.z < 0. || age < 0. || age > 2.2) continue;
    float w = (length(cc - q.xy) - age * uRipSpeed) / (uCellPx.y * 2.5);
    ripple = max(ripple, exp(-w * w) * (1. - age / 2.2));
  }

  float lp = lightAt(frag), lc = lightAt(cc);

  float settle = SETTLE + length(cc - uRes * .5) / (length(uRes) * .5) * OPEN + hash(cid) * .35;
  float start = settle - .5;
  float win = floor(uT * .5);
  if (hash(cid + win * 1.7) < IDLE) {
    float s0 = win * 2. + hash(cid + win) * 1.5;
    if (uT > s0) { start = s0; settle = s0 + .35; }
  }
  bool flipping = uT > start && uT < settle;
  float idx = DOT, b = DOTS * lc;
  if (flipping) { idx = randGlyph(cid, uStep); b = max(b, .35); }
  if (uT < start && start < SETTLE + OPEN + 1.) b = 0.;

  float haze = lp * lp * HAZE;
  vec2 c2 = cid - floor(vec2(uTs * DRIFT, uTs * DRIFT * .41));
  if (!flipping && hash(c2 * .917) < MOTE_DENSITY && lc > .12) {
    idx = hash(c2 + 9.) < .5 ? phraseAt(c2) : DIGIT0 + floor(hash(c2 + 4.) * 10.);
    b = MOTE_GAIN * lc * smoothstep(.12, .5, lc) * (.55 + .45 * step(.5, hash(c2 + floor(uTs * 3.))));
  }

  if (stir > .05 && hash(cid + uStep * .29) < stir) { idx = randGlyph(cid, uStep + 7.); b = max(b, .18 * stir + b); }
  if (ripple > .2) { idx = randGlyph(cid, uStep + 3.); b = max(b, ripple * .8); }

  float e = max(cc.y - uEdge, uRise - cc.y) / uBand;
  float keep = smoothstep(0., 1., e);
  float hc = hash(cid * 1.73 + 11.);
  float cut = hc < keep ? 1. : 0.;
  if (e < 1. && hc > keep - .18 && hc < keep) { idx = randGlyph(cid, uStep + 5.); b = max(b, .6 * (1. - e)); }
  haze *= keep;

  float ink = glyph(idx) * b * cut;
  ink *= mix(1., step(uMarginPx, distPx(cc)), uMark);
  ink *= step(0., cid.x) * step(0., cid.y) * step(cid.x, uGrid.x - 1.) * step(cid.y, uGrid.y - 1.);

  float d = distPx(frag);
  float m = clamp(.5 - d, 0., 1.) * uMark;
  float rim = exp(-pow(d / RIM_W, 2.)) * RIM * (.45 + 1.2 * lp) * uMark;
  vec2 q = Pof(frag);
  float vig = clamp(1. - VIGNETTE * dot(q, q), 0., 1.);
  float g = (hash(frag + fract(uT * 7.) * 91.) - .5) * GRAIN * uGrain;
  float col = (mix(haze + ink, FILL * .3, m) + rim) * vig * uBright + g;
  gl_FragColor = vec4(vec3(col), 1.);
}`;

const FULLSCREEN_VERT = "void main(){ gl_Position = vec4(position.xy, 0., 1.); }";

type Segment = [x0: number, y0: number, x1: number, y1: number];

const pathData = () => [...MARK_SVG.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);

export const MARK_PATHS = pathData();

function boxBlur(data: Float32Array, size: number, radius: number) {
  const tmp = new Float32Array(data.length);
  const pass = (src: Float32Array, dst: Float32Array, horizontal: boolean) => {
    for (let line = 0; line < size; line++) {
      const at = (k: number) => {
        const c = Math.min(size - 1, Math.max(0, k));
        return src[horizontal ? line * size + c : c * size + line];
      };
      let sum = 0;
      for (let k = -radius; k <= radius; k++) sum += at(k);
      for (let k = 0; k < size; k++) {
        dst[horizontal ? line * size + k : k * size + line] = sum / (2 * radius + 1);
        sum += at(k + radius + 1) - at(k - radius);
      }
    }
  };
  for (let i = 0; i < 3; i++) {
    pass(data, tmp, true);
    pass(tmp, data, false);
  }
}

function drawMask(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  const s = (size * (1 - 2 * PAD)) / 500;
  ctx.setTransform(s, 0, 0, s, size * PAD, size * PAD);
  ctx.fillStyle = "#fff";
  for (const d of pathData()) ctx.fill(new Path2D(d));
  return canvas;
}

function makeCanvasTexture(canvas: HTMLCanvasElement, mipmaps: boolean) {
  const tex = new CanvasTexture(canvas);
  if (mipmaps) {
    tex.minFilter = LinearMipmapLinearFilter;
    tex.anisotropy = 4;
  } else {
    tex.minFilter = LinearFilter;
    tex.generateMipmaps = false;
  }
  return tex;
}

function makeMarkTextures() {
  const size = MASK_SIZE;
  const canvas = drawMask(size);
  const ctx = canvas.getContext("2d")!;
  const img = ctx.getImageData(0, 0, size, size);
  const v = new Float32Array(size * size);
  for (let i = 0; i < v.length; i++) v[i] = img.data[i * 4] / 255;
  boxBlur(v, size, BLUR_RADIUS);
  for (let i = 0; i < v.length; i++) {
    const c = Math.min(255, v[i] * 400);
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = c;
  }
  ctx.putImageData(img, 0, 0);
  return { dist: buildDistanceField(SDF_SIZE), soft: makeCanvasTexture(canvas, true) };
}

function pathSegments() {
  const segs: Segment[] = [];
  for (const d of pathData()) {
    const tok = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? [];
    let i = 0;
    let cmd = "";
    let x = 0;
    let y = 0;
    let sx = 0;
    let sy = 0;
    const num = () => Number(tok[i++]);
    const lineTo = (nx: number, ny: number) => {
      segs.push([x, y, nx, ny]);
      x = nx;
      y = ny;
    };
    while (i < tok.length) {
      if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
      if (cmd === "Z") {
        lineTo(sx, sy);
        continue;
      }
      if (cmd === "M") {
        x = sx = num();
        y = sy = num();
        cmd = "L";
      } else if (cmd === "L") lineTo(num(), num());
      else if (cmd === "H") lineTo(num(), y);
      else if (cmd === "V") lineTo(x, num());
      else if (cmd === "C") {
        const [x0, y0, x1, y1, x2, y2, x3, y3] = [x, y, num(), num(), num(), num(), num(), num()];
        for (let k = 1; k <= 24; k++) {
          const t = k / 24;
          const u = 1 - t;
          lineTo(
            u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
            u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
          );
        }
      } else throw new Error(`mark svg: path command ${cmd} isn't supported`);
    }
  }
  return segs;
}

function buildDistanceField(size: number) {
  const maxD = 4 * CONFIG.MARGIN * 500;
  const segs = pathSegments();
  const scale = 500 / (1 - 2 * PAD);
  const toPx = (x: number) => (x / scale + PAD) * size - 0.5;
  const toPy = (y: number) => (1 - PAD - y / scale) * size - 0.5;
  const d2 = new Float32Array(size * size).fill(maxD * maxD);
  const sign = new Int8Array(size * size).fill(1);

  for (const [x0, y0, x1, y1] of segs) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const pxA = Math.max(0, Math.floor(toPx(Math.min(x0, x1) - maxD)));
    const pxB = Math.min(size - 1, Math.ceil(toPx(Math.max(x0, x1) + maxD)));
    const pyA = Math.max(0, Math.floor(toPy(Math.max(y0, y1) + maxD)));
    const pyB = Math.min(size - 1, Math.ceil(toPy(Math.min(y0, y1) - maxD)));
    for (let py = pyA; py <= pyB; py++) {
      const ry = (1 - (py + 0.5) / size - PAD) * scale - y0;
      for (let px = pxA; px <= pxB; px++) {
        const rx = ((px + 0.5) / size - PAD) * scale - x0;
        const t = Math.max(0, Math.min(1, (rx * dx + ry * dy) / len2));
        const ex = rx - dx * t;
        const ey = ry - dy * t;
        const dd = ex * ex + ey * ey;
        if (dd < d2[py * size + px]) d2[py * size + px] = dd;
      }
    }
  }

  for (let py = 0; py < size; py++) {
    const y = (1 - (py + 0.5) / size - PAD) * scale;
    const xs: number[] = [];
    for (const [x0, y0, x1, y1] of segs) if (y0 > y !== y1 > y) xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const a = Math.max(0, Math.ceil(toPx(xs[k])));
      const b = Math.min(size - 1, Math.floor(toPx(xs[k + 1])));
      for (let px = a; px <= b; px++) sign[py * size + px] = -1;
    }
  }

  const half = new Uint16Array(size * size);
  for (let i = 0; i < half.length; i++) half[i] = DataUtils.toHalfFloat((sign[i] * Math.sqrt(d2[i])) / 500);
  const tex = new DataTexture(half, size, size, RedFormat, HalfFloatType);
  tex.minFilter = tex.magFilter = LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

const STRIPE = (() => {
  const ys = [
    ...new Set(
      pathSegments()
        .filter(([x0, y0, x1, y1]) => y0 === y1 && Math.abs(x1 - x0) > 1)
        .map((s) => s[1]),
    ),
  ].sort((a, b) => a - b);
  return ys.length > 1 ? (ys[1] - ys[0]) / 500 : 1;
})();

function makeAtlas() {
  const canvas = document.createElement("canvas");
  canvas.width = 48 * GLYPHS.length;
  canvas.height = 80;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, 80);
  ctx.fillStyle = "#fff";
  ctx.font = `500 60px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  GLYPHS.forEach((ch, i) => ctx.fillText(ch, i * 48 + 24, 42));
  return makeCanvasTexture(canvas, false);
}

function markPixels(W: number, H: number, dpr: number, settings: Settings) {
  const cellH = Math.max(6, Math.round(settings.cell * dpr));
  const wanted = Math.min(settings.markSize, (W / H) * MARK_MAX_WIDTH) * H;
  return { cellH, markPx: (Math.max(1, Math.round((wanted * STRIPE) / cellH)) * cellH) / STRIPE };
}

export function markBoxCss() {
  const dpr = Math.min(devicePixelRatio || 1, DPR_MAX);
  return markPixels(Math.round(innerWidth * dpr), Math.round(innerHeight * dpr), dpr, defaultSettings()).markPx / dpr;
}

type Options = {
  canvas: HTMLCanvasElement;
  settings?: Settings;
  reduced?: boolean;
};

function createScene({ canvas, settings = defaultSettings(), reduced = false }: Options) {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false });
  } catch {
    return null;
  }
  renderer.setPixelRatio(1);
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const disposables: { dispose: () => void }[] = [renderer];

  const makePass = (uniforms: Record<string, IUniform>, fragmentShader: string) => {
    const material = new ShaderMaterial({
      uniforms,
      defines: DEFINES,
      fragmentShader,
      vertexShader: FULLSCREEN_VERT,
      depthTest: false,
      depthWrite: false,
    });
    const geometry = new PlaneGeometry(2, 2);
    const quad = new Mesh(geometry, material);
    quad.frustumCulled = false;
    const scene = new Scene();
    scene.add(quad);
    disposables.push(material, geometry);
    return scene;
  };

  const markTex = makeMarkTextures();
  const lightRT = new WebGLRenderTarget(2, 2, { type: HalfFloatType });
  disposables.push(markTex.dist, markTex.soft, lightRT);

  const lightU = {
    uRes: { value: new Vector2() },
    uMarkSize: { value: 1 },
    uMark: { value: 1 },
    uT: { value: 0 },
    uDir: { value: 0 },
    tSoft: { value: markTex.soft },
  };
  const gridU = {
    uRes: { value: new Vector2() },
    uMarkSize: { value: 1 },
    uMark: { value: 1 },
    uT: { value: 0 },
    uTs: { value: 0 },
    uStep: { value: 0 },
    uGrain: { value: 0 },
    uBright: { value: 1 },
    uCellPx: { value: new Vector2() },
    uGrid: { value: new Vector2() },
    uGridOffset: { value: new Vector2() },
    uAtlasN: { value: GLYPHS.length },
    uPhraseLen: { value: PHRASE.length },
    uPhrase: {
      value: PHRASE.split("")
        .map((c) => GLYPHS.indexOf(c))
        .concat(Array(32 - PHRASE.length).fill(0)),
    },
    uStirR: { value: 0 },
    uRipSpeed: { value: 0 },
    uPts: { value: Array.from({ length: NPTS }, () => new Vector3()) },
    uRip: { value: Array.from({ length: NRIP }, () => new Vector3(0, 0, -1)) },
    uMarkPx: { value: 1 },
    uMarginPx: { value: 0 },
    uEdge: { value: -1e6 },
    uRise: { value: -1e6 },
    uBand: { value: 1 },
    tLight: { value: lightRT.texture },
    tDist: { value: markTex.dist },
    tAtlas: { value: makeAtlas() as Texture },
  };

  let alive = true;
  document.fonts
    ?.load(`500 60px ${FONT}`)
    .then(() => {
      if (!alive) return;
      gridU.tAtlas.value.dispose();
      gridU.tAtlas.value = makeAtlas();
      if (reduced) renderFrame();
    })
    .catch(() => {});

  const lightScene = makePass(lightU, LIGHT_FRAG);
  const gridScene = makePass(gridU, GRID_FRAG);

  let layoutKey = "";
  let dpr = 1;
  const lightDownscale = () =>
    Math.min(innerWidth, innerHeight) < LIGHT_DOWNSCALE.smallScreen ? LIGHT_DOWNSCALE.small : LIGHT_DOWNSCALE.normal;

  function layout() {
    dpr = Math.min(devicePixelRatio || 1, DPR_MAX);
    const W = Math.round(innerWidth * dpr);
    const H = Math.round(innerHeight * dpr);
    const key = `${W}x${H}:${settings.markSize}:${settings.cell}`;
    if (key === layoutKey) return;
    layoutKey = key;

    renderer.setSize(W, H, false);
    lightRT.setSize(Math.ceil(W / lightDownscale()), Math.ceil(H / lightDownscale()));

    const { cellH, markPx } = markPixels(W, H, dpr, settings);
    const cellW = Math.max(4, Math.round(cellH * CELL_ASPECT));
    const halfCells = markPx / 2 / cellH;
    const marginCells = Math.max(0.5, Math.round(((CONFIG.MARGIN * markPx) / cellH + 0.25 + halfCells) * 2) / 2 - halfCells);
    const oddRows = Math.round((halfCells + marginCells) * 2) % 2 === 1;
    let rows = Math.ceil(H / cellH);
    if ((rows % 2 === 0) !== oddRows) rows += 1;
    const cols = Math.ceil(W / cellW);

    lightU.uRes.value.set(lightRT.width, lightRT.height);
    lightU.uMarkSize.value = gridU.uMarkSize.value = markPx / H / (1 - 2 * PAD);
    gridU.uMarkPx.value = markPx;
    gridU.uMarginPx.value = (marginCells - 0.25) * cellH;
    gridU.uRes.value.set(W, H);
    gridU.uCellPx.value.set(cellW, cellH);
    gridU.uGrid.value.set(cols, rows);
    gridU.uGridOffset.value.set((W - cols * cellW) / 2, (H - rows * cellH) / 2);
    gridU.uStirR.value = STIR_RADIUS * dpr;
    gridU.uRipSpeed.value = RIPPLE_SPEED * dpr;
  }

  type Point = { x: number; y: number; t: number };
  const trail: Point[] = [];
  const ripples: Point[] = [];
  let lastInput = 0;
  const poke = () => {
    lastInput = performance.now();
  };
  const onMove = (e: PointerEvent) => {
    poke();
    if (!settings.interactive) return;
    const now = performance.now() / 1000;
    const x = e.clientX * dpr;
    const y = (innerHeight - e.clientY) * dpr;
    const last = trail[trail.length - 1];
    if (last && Math.hypot(last.x - x, last.y - y) < TRAIL_STEP * dpr) {
      last.t = now;
      return;
    }
    trail.push({ x, y, t: now });
    if (trail.length > NPTS) trail.shift();
  };
  const onDown = (e: PointerEvent) => {
    poke();
    if (!settings.interactive) return;
    ripples.push({ x: e.clientX * dpr, y: (innerHeight - e.clientY) * dpr, t: time });
    if (ripples.length > NRIP) ripples.shift();
  };

  let time = reduced ? INTRO_END : 0;

  let blank = false;
  function renderFrame() {
    const [edge, rise] = edgeOf?.() ?? [null, null];
    const hidden = edge != null && edge <= 0 && (rise == null || rise >= innerHeight);
    if (hidden && blank) return;
    blank = hidden;
    layout();
    const now = performance.now() / 1000;
    const dir =
      DIR_SPEED * time + DIR_WOBBLE * (0.7 * Math.sin(time * 0.043 + CONFIG.SEED) + 0.3 * Math.sin(time * 0.11 + CONFIG.SEED * 2.3));

    lightU.uT.value = time;
    lightU.uDir.value = dir;
    renderer.setRenderTarget(lightRT);
    renderer.render(lightScene, camera);

    gridU.uT.value = time;
    gridU.uTs.value = Math.floor(time * FLIP_RATE) / FLIP_RATE;
    gridU.uStep.value = Math.floor(time * FLIP_RATE);
    gridU.uGrain.value = reduced ? 0 : 1;
    gridU.uBright.value = settings.brightness;
    gridU.uEdge.value = edge == null ? -1e6 : (innerHeight - edge) * dpr;
    gridU.uRise.value = rise == null ? -1e6 : (innerHeight - rise) * dpr;
    gridU.uBand.value = innerHeight * 0.4 * dpr;
    if (!settings.interactive) {
      trail.length = 0;
      ripples.length = 0;
    }
    gridU.uPts.value.forEach((v, i) => {
      const p = trail[trail.length - 1 - i];
      const k = p ? Math.max(0, 1 - (now - p.t) / TRAIL_LIFE) : 0;
      v.set(p?.x ?? 0, p?.y ?? 0, k * k * (3 - 2 * k));
    });
    gridU.uRip.value.forEach((v, i) => {
      const r = ripples[i];
      v.set(r?.x ?? 0, r?.y ?? 0, r ? r.t : -1);
    });
    renderer.setRenderTarget(null);
    renderer.render(gridScene, camera);
  }

  const dispose = () => {
    alive = false;
    cancelAnimationFrame(raf);
    removeEventListener("resize", renderFrame);
    removeEventListener("scroll", renderFrame);
    removeEventListener("pointermove", onMove);
    removeEventListener("scroll", poke);
    canvas.removeEventListener("pointerdown", onDown);
    gridU.tAtlas.value.dispose();
    for (const d of disposables) d.dispose();
  };

  let raf = 0;
  let edgeOf: (() => [number | null, number | null]) | undefined;
  const control = {
    setEdge(fn?: () => [number | null, number | null]) {
      edgeOf = fn;
      if (reduced) addEventListener("scroll", renderFrame, { passive: true });
    },
    dispose,
    setRunning(running: boolean) {
      settings.paused = !running;
      if (running) lastInput = performance.now() + 4000;
      if (reduced && running) renderFrame();
    },
    setMark(on: boolean) {
      lightU.uMark.value = gridU.uMark.value = on ? 1 : 0;
      if (reduced && !settings.paused) renderFrame();
    },
  };
  if (reduced) {
    if (!settings.paused) renderFrame();
    addEventListener("resize", renderFrame);
    return control;
  }

  addEventListener("pointermove", onMove);
  addEventListener("scroll", poke, { passive: true });
  canvas.addEventListener("pointerdown", onDown);
  let last = performance.now();
  const tick = (ts: number) => {
    raf = requestAnimationFrame(tick);
    if (settings.paused || held) {
      last = ts;
      return;
    }
    const fps = ts - lastInput < 1500 ? settings.fps : settings.fps / 2;
    if (fps > 0 && ts - last < 1000 / fps - 2) return;
    time += Math.min(fps > 0 ? 2 / fps : 0.05, (ts - last) / 1000) * settings.speed;
    last = ts;
    if (time > TIME_WRAP) {
      time = 0;
      ripples.length = 0;
    }
    renderFrame();
  };
  raf = requestAnimationFrame(tick);
  return control;
}

export function LightGrid({
  running = true,
  mark = true,
  edge,
  rise,
}: {
  running?: boolean;
  mark?: boolean;
  edge?: RefObject<HTMLElement | null>;
  rise?: RefObject<HTMLElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<ReturnType<typeof createScene>>(null);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const created = createScene({ canvas: canvasRef.current!, reduced, settings: { ...defaultSettings(), paused: true } });
    setScene(created);
    return () => created?.dispose();
  }, []);

  useEffect(() => scene?.setMark(mark), [scene, mark]);
  useEffect(() => scene?.setRunning(running), [scene, running]);
  useEffect(
    () =>
      scene?.setEdge(
        edge && (() => [edge.current?.getBoundingClientRect().bottom ?? null, rise?.current?.getBoundingClientRect().top ?? null]),
      ),
    [scene, edge, rise],
  );

  return (
    <div className="fixed inset-0 overflow-hidden bg-background">
      <canvas ref={canvasRef} className="fixed inset-0 block h-screen w-screen" />
    </div>
  );
}
