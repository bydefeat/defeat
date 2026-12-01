import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

const CELL = 4;
const M = 14000;
const DECAY = 0.84;
const RGB = [231, 32, 35];
const MORPH = 1.15;
const SPREAD = 0.35;

type Form = (i: number, t: number, w: number, h: number, out: Float32Array) => void;

const rnd = Math.random;
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

const PER = 70;
const TRAIL = 44;
const DROPS = Math.floor(M / PER);
const DX = Float32Array.from({ length: DROPS }, () => rnd());
const DZ = Float32Array.from({ length: DROPS }, () => rnd() ** 1.6);
const DS = Float32Array.from({ length: DROPS }, () => 0.16 + rnd() * 0.14);
const DP = Float32Array.from({ length: DROPS }, () => rnd());
const droplets: Form = (i, t, w, h, o) => {
  const d = Math.floor(i / PER);
  if (d >= DROPS) {
    o[2] = 0;
    return;
  }
  const k = i % PER;
  const z = DZ[d];
  const near = 0.35 + z * 0.65;
  const x = DX[d] * w;
  const floor = h * (0.42 + z * 0.4);
  const p = (t * DS[d] * (0.6 + z * 0.6) + DP[d]) % 1;
  const FALL = 0.72;
  if (k < TRAIL) {
    const q = p / FALL;
    const head = -h * 0.15 + q * (floor + h * 0.15);
    const len = h * 0.1 * near;
    const f = k / TRAIL;
    o[0] = x;
    o[1] = head - f * len;
    o[2] = q < 1 ? (k === 0 ? 2.4 : (1 - f) ** 2.2 * 0.9) * near * Math.min(1, q * 6) : 0;
    return;
  }
  const q = (p - FALL) / (1 - FALL);
  const j = k - TRAIL;
  const n = PER - TRAIL;
  const ring = j % 2;
  const ang = ((j >> 1) / (n / 2)) * Math.PI * 2;
  const R = (q * (1 - ring * 0.45)) * w * 0.05 * (0.5 + near);
  o[0] = x + Math.cos(ang) * R;
  o[1] = floor + Math.sin(ang) * R * 0.22;
  o[2] = q >= 0 ? (1 - q) ** 1.6 * 1.3 * near * (ring ? 0.55 : 1) : 0;
};

const COLS = 96;
const ROWS = Math.ceil(M / COLS);
const floor: Form = (i, t, w, h, o) => {
  const u = (i % COLS) / (COLS - 1);
  const v = Math.floor(i / COLS) / (ROWS - 1);
  const x = (u - 0.5) * 2.4;
  const d = 0.45 + v * 2.2;
  const wave = Math.sin(x * 3 + t * 0.9) * Math.cos(v * 7 - t * 0.7) * 0.09 + Math.sin((x + v) * 5 - t * 1.3) * 0.03;
  o[0] = w * 0.5 + (x * w * 0.46) / d;
  o[1] = h * 0.12 + ((0.42 - wave) * h * 0.62) / d;
  const crest = Math.max(0, wave) * 5;
  o[2] = (0.1 + 0.38 / d + crest * 0.8) * Math.min(1, (1.2 - Math.abs(x) / 1.2) * 2);
};

const STRANDS = 3;
const HJ = Float32Array.from({ length: M }, () => (rnd() + rnd() - 1) * 0.5);
const helix: Form = (i, t, w, h, o) => {
  const s = i % STRANDS;
  const u = Math.floor(i / STRANDS) / (M / STRANDS);
  const ph = u * Math.PI * 5 + t * 0.7 + (s * Math.PI * 2) / STRANDS;
  const z = Math.cos(ph);
  o[0] = -w * 0.08 + u * w * 1.16;
  o[1] = h * 0.4 + Math.sin(ph) * h * (0.14 + 0.05 * Math.sin(u * 3 + t * 0.4)) + HJ[i] * (1.5 + z);
  o[2] = (0.12 + 0.95 * ((z + 1) / 2) ** 2.2) * (0.6 + 0.4 * Math.sin(u * 22 - t * 2.2 + s) ** 2);
};

const EDGE = Math.floor(M * 0.7);
const CUBE_E: [number[], number[]][] = [];
for (const a of [-1, 1]) for (const b of [-1, 1]) {
  CUBE_E.push([[-1, a, b], [1, a, b]], [[a, -1, b], [a, 1, b]], [[a, b, -1], [a, b, 1]]);
}
const CU = Float32Array.from({ length: M }, () => rnd());
const CV = Float32Array.from({ length: M }, () => rnd());
const cube: Form = (i, t, w, h, o) => {
  let x: number, y: number, z: number;
  if (i < EDGE) {
    const [p, q] = CUBE_E[i % 12];
    const u = CU[i];
    x = p[0] + (q[0] - p[0]) * u;
    y = p[1] + (q[1] - p[1]) * u;
    z = p[2] + (q[2] - p[2]) * u;
  } else {
    const f = i % 6;
    const ax = f >> 1;
    const sg = f & 1 ? 1 : -1;
    const u = CU[i] * 2 - 1;
    const v = CV[i] * 2 - 1;
    [x, y, z] = ax === 0 ? [sg, u, v] : ax === 1 ? [u, sg, v] : [u, v, sg];
  }
  const ry = t * 0.35;
  const rx = 0.55 + Math.sin(t * 0.3) * 0.12;
  const x1 = x * Math.cos(ry) + z * Math.sin(ry);
  const z1 = -x * Math.sin(ry) + z * Math.cos(ry);
  const y2 = y * Math.cos(rx) - z1 * Math.sin(rx);
  const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
  const S = Math.min(w, h) * 0.2;
  const persp = 3.4 / (3.4 + z2);
  o[0] = w * 0.5 + x1 * S * persp;
  o[1] = h * 0.4 + y2 * S * persp;
  const depth = (z2 + 1.8) / 3.6;
  o[2] = (i < EDGE ? 0.35 + depth * 1.1 : 0.05 + depth * 0.2) * (0.75 + 0.25 * Math.sin(CU[i] * 30 + t * 2));
};

const FORMS: Record<string, Form> = { '/contact': droplets, '/payment': floor, '/services': helix, '/products': cube };
const formFor = (path: string) => FORMS[path] ?? (path.startsWith('/services/') ? helix : path.startsWith('/products/') ? cube : undefined);

export function Scene() {
  const { pathname } = useLocation();
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ go: (path: string) => void } | null>(null);

  useEffect(() => {
    const box = boxRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let heat = new Float32Array(0);
    let img: ImageData | null = null;
    let out = new Uint32Array(0);

    const PX = new Float32Array(M);
    const PY = new Float32Array(M);
    const PB = new Float32Array(M);
    const FX = new Float32Array(M);
    const FY = new Float32Array(M);
    const FB = new Float32Array(M);
    const SX = new Float32Array(M);
    const SY = new Float32Array(M);
    const DL = new Float32Array(M);
    const tmp = new Float32Array(3);

    let cache: { x: Float32Array; y: Float32Array; b: Float32Array } | null = null;
    let form: Form | null = null;
    let target: { x: Float32Array; y: Float32Array; b: Float32Array } | null = null;
    let morphStart = -1;
    let onDone: (() => void) | null = null;
    let raf = 0;
    let last = 0;
    let sampleTimer = 0;

    const resize = () => {
      w = Math.ceil(box.clientWidth / CELL);
      h = Math.ceil(box.clientHeight / CELL);
      if (!w || !h) return;
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${w * CELL}px`;
      canvas.style.height = `${h * CELL}px`;
      heat = new Float32Array(w * h);
      img = ctx.createImageData(w, h);
      out = new Uint32Array(img.data.buffer);
    };

    const sample = () => {
      const bh = document.querySelector<HTMLCanvasElement>('[data-bh] canvas');
      if (!bh || !bh.width) return null;
      const d = bh.getContext('2d')!.getImageData(0, 0, bh.width, bh.height).data;
      const idx: number[] = [];
      for (let p = 0; p < bh.width * bh.height; p++) if (d[p * 4 + 3] > 50) idx.push(p);
      if (idx.length < 50) return null;
      const s = { x: new Float32Array(M), y: new Float32Array(M), b: new Float32Array(M) };
      for (let i = 0; i < M; i++) {
        const p = idx[(rnd() * idx.length) | 0];
        s.x[i] = p % bh.width;
        s.y[i] = (p / bh.width) | 0;
        s.b[i] = 0.4 + (d[p * 4 + 3] / 255) * 0.9;
      }
      return s;
    };

    const plot = (x: number, y: number, v: number) => {
      const xi = x | 0;
      const yi = y | 0;
      if (xi >= 0 && yi >= 0 && xi < w && yi < h) heat[yi * w + xi] += v;
    };

    const draw = () => {
      if (!img) return;
      const dark = document.documentElement.classList.contains('dark');
      const [r0, g0, b0] = RGB;
      for (let i = 0; i < heat.length; i++) {
        const v = heat[i];
        if (v < 0.02) {
          out[i] = 0;
          continue;
        }
        const alpha = v >= 1 ? 255 : (v * 255) | 0;
        const hot = dark && v > 1 ? Math.min(1, (v - 1) * 0.5) : 0;
        out[i] = (alpha << 24) | ((b0 + (255 - b0) * hot * 0.75) << 16) | ((g0 + (255 - g0) * hot * 0.75) << 8) | (r0 + (255 - r0) * hot);
      }
      ctx.putImageData(img, 0, 0);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const t = now / 1000;
      const fade = DECAY ** (dt * 60);
      const gain = dt * 60 * 0.42;
      for (let i = 0; i < heat.length; i++) heat[i] *= fade;

      const morphing = morphStart >= 0;
      let done = true;
      for (let i = 0; i < M; i++) {
        let tx: number;
        let ty: number;
        let tb: number;
        if (target) {
          tx = target.x[i];
          ty = target.y[i];
          tb = target.b[i];
        } else if (form) {
          form(i, t, w, h, tmp);
          tx = tmp[0];
          ty = tmp[1];
          tb = tmp[2];
        } else continue;

        if (morphing) {
          const k = Math.min(1, Math.max(0, (t - morphStart - DL[i]) / MORPH));
          if (k < 1) done = false;
          const e = ease(k);
          const s = Math.sin(Math.PI * k);
          PX[i] = FX[i] + (tx - FX[i]) * e + SX[i] * s;
          PY[i] = FY[i] + (ty - FY[i]) * e + SY[i] * s;
          PB[i] = (FB[i] + (tb - FB[i]) * e) * (1 - s * 0.45);
        } else {
          PX[i] = tx;
          PY[i] = ty;
          PB[i] = tb;
        }
        plot(PX[i], PY[i], PB[i] * gain);
      }

      if (morphing && done) {
        morphStart = -1;
        const cb = onDone;
        onDone = null;
        cb?.();
      }
      draw();
    };
    const frame = (now: number) => {
      tick(now);
      raf = requestAnimationFrame(frame);
    };

    const run = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const halt = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const startMorph = (fromCache: boolean) => {
      const t = performance.now() / 1000;
      for (let i = 0; i < M; i++) {
        if (fromCache && cache) {
          FX[i] = cache.x[i];
          FY[i] = cache.y[i];
          FB[i] = cache.b[i];
        } else if (!raf && !PB[i]) {
          FX[i] = rnd() * w;
          FY[i] = rnd() * h;
          FB[i] = 0;
        } else {
          FX[i] = PX[i];
          FY[i] = PY[i];
          FB[i] = PB[i];
        }
        const a = rnd() * Math.PI * 2;
        const m = (0.08 + rnd() * 0.2) * Math.min(w, h);
        SX[i] = Math.cos(a) * m;
        SY[i] = Math.sin(a) * m;
        DL[i] = rnd() * SPREAD;
      }
      morphStart = t;
    };

    const setVisible = (v: boolean, instant = false) => {
      box.style.transition = instant ? 'none' : '';
      box.style.opacity = v ? '1' : '0';
    };

    const watchHome = () => {
      clearInterval(sampleTimer);
      sampleTimer = window.setInterval(() => {
        const s = sample();
        if (s) cache = s;
      }, 350);
    };

    const go = (path: string) => {
      const next = formFor(path);
      const leavingHome = !form && !target;
      clearInterval(sampleTimer);
      if (next) {
        target = null;
        form = next;
        setVisible(true, leavingHome && !!cache);
        if (reduce) {
          halt();
          heat.fill(0);
          const n = performance.now();
          for (let k = 0; k < 30; k++) tick(n + k * 16);
          return;
        }
        startMorph(leavingHome && !!cache);
        onDone = null;
        run();
        return;
      }
      if (leavingHome) {
        setVisible(false);
        watchHome();
        return;
      }
      document.documentElement.dataset.scene = 'in';
      let tries = 0;
      const grab = () => {
        const s = sample();
        if (!s && tries++ < 20) return void requestAnimationFrame(grab);
        if (!s || reduce) {
          delete document.documentElement.dataset.scene;
          setVisible(false);
          form = null;
          halt();
          watchHome();
          return;
        }
        cache = s;
        startMorph(false);
        form = null;
        target = s;
        onDone = () => {
          delete document.documentElement.dataset.scene;
          setVisible(false);
          setTimeout(() => {
            if (box.style.opacity === '0') {
              target = null;
              halt();
              heat.fill(0);
              draw();
            }
          }, 700);
          watchHome();
        };
        run();
      };
      setTimeout(grab, 220);
    };

    api.current = { go };
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    resize();
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) halt();
      else if (!reduce && (form || target)) run();
    });
    io.observe(box);
    return () => {
      io.disconnect();
      halt();
      clearInterval(sampleTimer);
      ro.disconnect();
      delete document.documentElement.dataset.scene;
    };
  }, []);

  useEffect(() => {
    api.current?.go(pathname);
  }, [pathname]);

  const dot = `linear-gradient(90deg, #000 ${CELL - 1}px, transparent 0), linear-gradient(#000 ${CELL - 1}px, transparent 0)`;
  return (
    <div
      ref={boxRef}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-svh overflow-hidden transition-opacity duration-700 [mask-image:linear-gradient(#000_55%,transparent)]"
      style={{ opacity: 0 }}
    >
      <canvas
        ref={canvasRef}
        className="block"
        style={{
          imageRendering: 'pixelated',
          maskImage: dot,
          maskSize: `${CELL}px ${CELL}px`,
          maskComposite: 'intersect',
          WebkitMaskImage: dot,
          WebkitMaskSize: `${CELL}px ${CELL}px`,
          WebkitMaskComposite: 'source-in',
        }}
      />
    </div>
  );
}
