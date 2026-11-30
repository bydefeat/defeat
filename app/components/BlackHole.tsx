import { useEffect, useRef } from 'react';


const CELL = 4;
const N = 20000;
const CORE = 1500;
const SECOND = 700;
const GLOW = 1100;
const RIM = CORE + SECOND + GLOW;
const SPOTS = 4;
const SPOT_N = 90;
const STARS = 260;
const TILT = 0.28;
const FLAT = 0.12;
const SPIN = 0.12;
const DECAY = 0.86;
const RGB = [231, 32, 35];

const rnd = Math.random;
const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 2;

export function BlackHole() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cosT = Math.cos(TILT);
    const sinT = Math.sin(TILT);

    const R = new Float32Array(N);
    const A = new Float32Array(N);
    const Z = new Float32Array(N);
    const B = new Float32Array(N);
    const spawn = (i: number) => {
      A[i] = rnd() * Math.PI * 2;
      if (i < CORE) {
        R[i] = 1 + Math.abs(gauss()) * 0.004;
        Z[i] = gauss() * 0.0015;
        B[i] = 1.1 + rnd() * 0.7;
      } else if (i < CORE + SECOND) {
        R[i] = 1.032 + Math.abs(gauss()) * 0.003;
        Z[i] = gauss() * 0.0015;
        B[i] = 0.55 + rnd() * 0.35;
      } else if (i < RIM) {
        R[i] = 1 + gauss() * 0.045;
        Z[i] = gauss() * 0.01;
        B[i] = 0.15 + rnd() * 0.3;
      } else {
        R[i] = 1.03 + 2.4 * rnd() ** 1.6;
        Z[i] = (gauss() * 0.05 + rnd() * 0.22) * (R[i] - 1);
        B[i] = (0.25 + rnd() * 0.75) * Math.exp(-(R[i] - 1) * 0.7);
      }
    };
    for (let i = 0; i < N; i++) spawn(i);

    const SX = Float32Array.from({ length: STARS }, rnd);
    const SY = Float32Array.from({ length: STARS }, rnd);
    const SB = Float32Array.from({ length: STARS }, () => 0.1 + rnd() * 0.4);
    const SP = Float32Array.from({ length: STARS }, () => rnd() * 6.28);

    let w = 0;
    let h = 0;
    let heat = new Float32Array(0);
    let img: ImageData | null = null;
    let out = new Uint32Array(0);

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

    const step = (dt: number, t: number) => {
      const S = Math.max(0.55 * w, 0.45 * h);
      const cx = 0.55 * w + S * cosT;
      const cy = 0.15 * h + S * sinT;
      const fade = DECAY ** (dt * 60);
      const gain = dt * 60 * 0.4;

      for (let i = 0; i < heat.length; i++) heat[i] *= fade;

      const plot = (r: number, a: number, z: number, v: number) => {
        const X = r * Math.cos(a);
        const Y = r * Math.sin(a) * FLAT + z;
        const x = (cx + S * (X * cosT - Y * sinT)) | 0;
        const y = (cy + S * (X * sinT + Y * cosT)) | 0;
        if (x >= 0 && y >= 0 && x < w && y < h) heat[y * w + x] += v;
      };

      const breathe = 1 + 0.18 * Math.sin(t * 1.1);

      for (let i = 0; i < N; i++) {
        let r = R[i];
        A[i] += (dt * SPIN) / (r * Math.sqrt(r));
        if (i >= RIM) {
          r -= dt * 0.006 * r;
          if (r < 1.03) {
            spawn(i);
            r = R[i];
          } else R[i] = r;
        }
        const a = A[i];
        plot(r, a, Z[i], B[i] * (0.6 + 0.4 * Math.sin(a + 1.2)) * gain * (i < CORE + SECOND ? breathe : 1));
      }

      for (let k = 0; k < SPOTS; k++) {
        const center = (k / SPOTS) * Math.PI * 2 + t * (0.35 + k * 0.06);
        const pulse = 0.8 + 0.4 * Math.sin(t * 2 + k * 1.7);
        for (let j = 0; j < SPOT_N; j++) {
          plot(1 + Math.abs(gauss()) * 0.005, center + gauss() * 0.01, gauss() * 0.002, 1.4 * pulse * gain);
        }
      }

      for (let i = 0; i < STARS; i++) {
        const k = ((SY[i] * h) | 0) * w + ((SX[i] * w) | 0);
        heat[k] = Math.max(heat[k], SB[i] * (0.6 + 0.4 * Math.sin(t * 1.5 + SP[i])));
      }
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
        const r = r0 + (255 - r0) * hot;
        const g = g0 + (255 - g0) * hot * 0.75;
        const b = b0 + (255 - b0) * hot * 0.75;
        out[i] = (alpha << 24) | (b << 16) | (g << 8) | r;
      }
      ctx.putImageData(img, 0, 0);
    };

    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      step(dt, now / 1000);
      draw();
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (raf || reduce) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) {
        for (let k = 0; k < 40; k++) step(1 / 60, k / 60);
        draw();
      }
    });
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    ro.observe(box);
    io.observe(box);
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const dot = `linear-gradient(90deg, #000 ${CELL - 1}px, transparent 0), linear-gradient(#000 ${CELL - 1}px, transparent 0)`;
  return (
    <div ref={boxRef} data-bh aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="block opacity-100 transition-opacity duration-1000 starting:opacity-0"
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
