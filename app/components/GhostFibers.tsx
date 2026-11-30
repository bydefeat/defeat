import { useEffect, useRef } from 'react';

// Nền "sợi ma" vẽ bằng pixel dither (cùng phong cách với BlackHole):
// - Vài dải ribbon, mỗi dải gồm nhiều sợi mảnh lượn sóng và trôi chậm.
// - Độ rộng dải nhân với cos(...) nên dải tự xoắn: các sợi dồn lại, bắt chéo rồi toả ra (chỗ gập sáng rực).
// - Độ sâu trường ảnh: dải ở xa mờ hơn và bị rải lệch ngẫu nhiên như ảnh bị out nét; dải gần sắc nét.
// - Vết sáng mờ dần qua các frame tạo cảm giác phát sáng, kéo đuôi.
// Chỉ chạy khi `active` (panel đang mở), canvas ~85x110 ô nên rất nhẹ.

const CELL = 3; // px CSS mỗi ô: chấm 2px + khe 1px
const FIBERS = 12; // số sợi trong một dải
const DECAY = 0.82; // độ mờ dần mỗi frame (ở 60fps)
const RGB = [231, 32, 35]; // đỏ DEFEAT

// y: vị trí dọc (0..1), width: độ rộng dải, depth: 1 = gần/sắc nét, nhỏ = xa/nhoè
const RIBBONS = [
  { y: 0.62, width: 0.2, depth: 1, speed: 0.32, phase: 0 },
  { y: 0.52, width: 0.28, depth: 0.55, speed: 0.22, phase: 2.1 },
  { y: 0.72, width: 0.16, depth: 0.3, speed: 0.4, phase: 4.2 },
];

export function GhostFibers({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = ref.current!;
    const box = canvas.parentElement!;
    const ctx = canvas.getContext('2d')!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let heat = new Float32Array(0);
    let img: ImageData | null = null;
    let out = new Uint32Array(0);
    let raf = 0;
    let last = performance.now();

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

    const step = (t: number, dt: number) => {
      const fade = DECAY ** (dt * 60);
      for (let i = 0; i < heat.length; i++) heat[i] *= fade;
      const gain = dt * 60 * 0.11;

      for (const r of RIBBONS) {
        const blur = (1 - r.depth) * 5; // độ nhoè theo độ sâu (đơn vị ô)
        for (let x = 0; x < w; x++) {
          const u = x / w;
          // Đường giữa của dải: hai sóng chồng nhau, trôi theo thời gian
          const base = r.y + 0.13 * Math.sin(u * 5.2 + t * r.speed + r.phase) + 0.06 * Math.sin(u * 11 - t * r.speed * 1.7 + r.phase * 2);
          // Xoắn: độ rộng đổi dấu theo x và t → các sợi dồn lại rồi bắt chéo
          const twist = Math.cos(u * 4.5 + t * r.speed * 1.3 + r.phase * 1.5);
          for (let f = 0; f < FIBERS; f++) {
            const k = f / (FIBERS - 1) - 0.5;
            const wobble = 0.012 * Math.sin(u * 17 + f * 1.7 + t * 0.9); // mỗi sợi lượn riêng một chút
            let y = (base + k * r.width * twist + wobble) * h;
            let xx = x;
            if (blur) {
              xx += (Math.random() - 0.5) * blur;
              y += (Math.random() - 0.5) * blur;
            }
            const xi = xx | 0;
            const yi = y | 0;
            if (xi < 0 || yi < 0 || xi >= w || yi >= h) continue;
            heat[yi * w + xi] += gain * r.depth;
          }
        }
      }
    };

    const draw = () => {
      if (!img) return;
      const dark = document.documentElement.classList.contains('dark');
      const [r0, g0, b0] = RGB;
      for (let i = 0; i < heat.length; i++) {
        const v = heat[i];
        if (v < 0.03) {
          out[i] = 0;
          continue;
        }
        const alpha = v >= 1 ? 255 : (v * 255) | 0;
        const hot = dark && v > 1 ? Math.min(1, (v - 1) * 0.4) : 0; // chỗ sợi dồn dày ngả sang trắng hồng
        const r = r0 + (255 - r0) * hot;
        const g = g0 + (255 - g0) * hot * 0.7;
        const b = b0 + (255 - b0) * hot * 0.7;
        out[i] = (alpha << 24) | (b << 16) | (g << 8) | r;
      }
      ctx.putImageData(img, 0, 0);
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      step(now / 1000, dt);
      draw();
      raf = requestAnimationFrame(frame);
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) {
        for (let k = 0; k < 30; k++) step(k / 60, 1 / 60);
        draw();
      }
    });
    ro.observe(box);
    if (!reduce) raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [active]);

  const dot = `linear-gradient(90deg, #000 ${CELL - 1}px, transparent 0), linear-gradient(#000 ${CELL - 1}px, transparent 0)`;
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0"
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
  );
}
