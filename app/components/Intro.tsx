import { useEffect, useRef, useState } from 'react';

// Geometry of /public/defeat-logo.svg (viewBox 45 274 3998 3549): the D outline and the two bars as pills.
const VB = [45, 274, 3998, 3549] as const;
const LOGO =
  'M1890 277H2276A1763 1770.5 0 0 1 2276 3818H321.5A276.5 276.5 0 0 1 321.5 3265H2276A1156 1217.5 0 0 0 2276 830H1890A276.5 276.5 0 0 1 1890 277Z' +
  'M1408.5 1274H2316.5A276.5 276.5 0 0 1 2316.5 1827H1408.5A276.5 276.5 0 0 1 1408.5 1274Z' +
  'M878.5 2268H2316.5A276.5 276.5 0 0 1 2316.5 2821H878.5A276.5 276.5 0 0 1 878.5 2268Z';

// Same pixel grid and colouring as BlackHole: 4px cells drawn as 3px dots.
const CELL = 4;
const RGB = [231, 32, 35] as const;
const DOT = `linear-gradient(90deg, #000 ${CELL - 1}px, transparent 0), linear-gradient(#000 ${CELL - 1}px, transparent 0)`;
const HOLD = 1.6; // seconds on screen before the page starts fading in (2s in total)
const SETTLE = 1.2; // the tumble eases back to facing front by then
const FADE = 0.4;

// The mark extruded in 3D and ray-cast onto the pixel grid. Starts after hydration, which briefly
// blocks the main thread; the cover is prerendered so nothing flashes before that.
// Lives in the root App, which persists across client navigations, so it only plays on a full load.
export function Intro({ onReveal }: { onReveal?: () => void }) {
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current!;
    root.style.animation = 'none';
    let raf = 0;
    let live = true;
    const finish = () => {
      if (!live) return;
      live = false;
      setDone(true);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || performance.now() > 5000) {
      onReveal?.();
      finish();
      return;
    }

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const dark = document.documentElement.classList.contains('dark');
    const cw = Math.ceil(document.documentElement.clientWidth / CELL);
    const ch = Math.ceil(innerHeight / CELL);
    canvas.width = cw;
    canvas.height = ch;
    canvas.style.width = `${cw * CELL}px`;
    canvas.style.height = `${ch * CELL}px`;
    const img = ctx.createImageData(cw, ch);
    const out = new Uint32Array(img.data.buffer);

    // Logo size in cells, and its extrusion depth.
    const LW = Math.max(44, Math.min(72, Math.round(cw * 0.32)));
    const LH = (LW * VB[3]) / VB[2];
    const h = LW * 0.08;
    const cx = cw / 2;
    const cy = ch * 0.47;

    // Coverage mask of the mark.
    const MW = 320;
    const MH = Math.round((MW * VB[3]) / VB[2]);
    const off = document.createElement('canvas');
    off.width = MW;
    off.height = MH;
    const o = off.getContext('2d', { willReadFrequently: true })!;
    o.scale(MW / VB[2], MH / VB[3]);
    o.translate(-VB[0], -VB[1]);
    o.fill(new Path2D(LOGO));
    const px = o.getImageData(0, 0, MW, MH).data;
    const mask = new Uint8Array(MW * MH);
    for (let i = 0; i < mask.length; i++) mask[i] = px[i * 4 + 3] > 127 ? 1 : 0;
    const inside = (x: number, y: number) => {
      const u = Math.floor((x / LW + 0.5) * MW);
      const v = Math.floor((y / LH + 0.5) * MH);
      return u >= 0 && v >= 0 && u < MW && v < MH && mask[v * MW + u] === 1;
    };

    // Light from the upper left, towards the viewer (unit vector pointing at the light).
    const ll = Math.hypot(0.5, 0.6, 0.8);
    const lx = -0.5 / ll;
    const ly = -0.6 / ll;
    const lz = -0.8 / ll;
    const R = Math.ceil(Math.hypot(LW / 2, LH / 2, h)) + 1;
    const x0 = Math.max(0, Math.floor(cx - R));
    const x1 = Math.min(cw - 1, Math.ceil(cx + R));
    const y0 = Math.max(0, Math.floor(cy - R));
    const y1 = Math.min(ch - 1, Math.ceil(cy + R));
    const [r0, g0, b0] = RGB;

    let t0 = 0;
    let revealed = false;
    const frame = (now: number) => {
      if (!t0) t0 = now;
      const t = (now - t0) / 1000;
      // Tumble on all three axes, damped back to facing front by SETTLE.
      const env = (1 - Math.min(1, t / SETTLE)) ** 2;
      const ax = env * 0.75 * Math.sin(t * 3.3 + 1.2);
      const ay = env * 1.1 * Math.cos(t * 4 + 0.3);
      const az = env * 0.35 * Math.sin(t * 2.4 + 0.4);
      // M = Rx(ax) * Ry(ay) * Rz(az), object -> world.
      const [sx, cxr, sy, cy_, sz, cz] = [Math.sin(ax), Math.cos(ax), Math.sin(ay), Math.cos(ay), Math.sin(az), Math.cos(az)];
      const m00 = cy_ * cz,
        m01 = -cy_ * sz,
        m02 = sy;
      const m10 = sx * sy * cz + cxr * sz,
        m11 = -sx * sy * sz + cxr * cz,
        m12 = -sx * cy_;
      const m20 = -cxr * sy * cz + sx * sz,
        m21 = cxr * sy * sz + sx * cz,
        m22 = cxr * cy_;
      // Ray along +z in world space; in object space its direction is the third row of M.
      const dx = m20,
        dy = m21,
        dz = m22;
      const dl = Math.hypot(dx, dy) || 1;
      // Shading of the front face (normal -z) and of walls (normal facing back along the ray).
      const front = Math.max(0, -(m02 * lx + m12 * ly + m22 * lz));
      const wx = -dx / dl,
        wy = -dy / dl;
      const wall = Math.max(0, (m00 * wx + m01 * wy) * lx + (m10 * wx + m11 * wy) * ly + (m20 * wx + m21 * wy) * lz);
      const noise = Math.max(0, 1 - t / 0.35); // pixels flicker briefly while the mark resolves
      const sweep = -0.5 + (t - SETTLE + 0.1) * 4; // gloss band crossing the front once it faces us

      out.fill(0);
      for (let py = y0; py <= y1; py++) {
        const Y = py + 0.5 - cy;
        for (let pxl = x0; pxl <= x1; pxl++) {
          const X = pxl + 0.5 - cx;
          // Orthographic ray through the extruded slab |z| <= h in object space.
          const ox = m00 * X + m10 * Y,
            oy = m01 * X + m11 * Y,
            oz = m02 * X + m12 * Y;
          const ta = (-h - oz) / dz;
          const tb = (h - oz) / dz;
          const n = Math.max(1, Math.ceil(Math.abs(tb - ta) * dl * 2));
          let v = -1;
          for (let i = 0; i <= n; i++) {
            const tt = ta + ((tb - ta) * i) / n;
            const xo = ox + tt * dx;
            const yo = oy + tt * dy;
            if (inside(xo, yo)) {
              if (i === 0) {
                const g = xo / LW + 0.5 - (yo / LH) * 0.35 - sweep;
                v = 0.4 + 0.55 * front + 0.2 * (0.5 - yo / LH) + 1.1 * Math.exp(-(g * g) / 0.006);
              } else v = 0.15 + 0.5 * wall;
              break;
            }
          }
          if (v < 0) continue;
          if (noise && Math.random() < noise) v *= Math.random();
          const al = v >= 1 ? 255 : (v * 255) | 0;
          const hot = v > 1 ? Math.min(1, (v - 1) * 1.2) : 0;
          const r = dark ? r0 + (255 - r0) * hot : r0 + (255 - r0) * hot * 0.6;
          const gg = dark ? g0 + (255 - g0) * hot * 0.75 : g0 + (150 - g0) * hot * 0.6;
          const b = dark ? b0 + (255 - b0) * hot * 0.75 : b0 + (150 - b0) * hot * 0.6;
          out[py * cw + pxl] = (al << 24) | (b << 16) | (gg << 8) | r;
        }
      }
      ctx.putImageData(img, 0, 0);

      if (!revealed && t > HOLD) {
        revealed = true;
        root.style.transition = `opacity ${FADE}s ease`;
        root.style.opacity = '0';
        onReveal?.();
      }
      if (t > HOLD + FADE) return finish();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      live = false;
      cancelAnimationFrame(raf);
    };
  }, []);

  if (done) return null;
  return (
    <div ref={rootRef} aria-hidden className="intro pointer-events-none fixed inset-0 z-[100] overflow-hidden bg-[var(--bg)]">
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 block"
        style={{
          imageRendering: 'pixelated',
          maskImage: DOT,
          maskSize: `${CELL}px ${CELL}px`,
          maskComposite: 'intersect',
          WebkitMaskImage: DOT,
          WebkitMaskSize: `${CELL}px ${CELL}px`,
          WebkitMaskComposite: 'source-in',
        }}
      />
    </div>
  );
}
