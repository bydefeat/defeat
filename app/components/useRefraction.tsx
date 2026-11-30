import { useEffect, useId, useRef } from 'react';

// Khúc xạ ở mép kính kiểu iOS 26: nền phía sau bị bẻ cong dần về phía viền như qua thấu kính.
// Cách làm: tạo displacement map (kênh R lệch ngang, kênh B lệch dọc, giữa xám = đứng yên)
// đúng bằng kích thước phần tử, rồi đưa vào backdrop-filter: url(#filter).
// Chỉ Chromium vẽ được url() trong backdrop-filter; trình duyệt khác giữ kính mờ của class .glass.

function displacementMap(w: number, h: number, r: number) {
  const edge = Math.max(4, Math.min(w, h) * 0.18); // độ rộng vùng viền bị bẻ cong
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
<defs>
<linearGradient id="x" x1="100%" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>
<linearGradient id="y" x1="0" y1="0" x2="0" y2="100%"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient>
</defs>
<rect width="${w}" height="${h}" fill="#000"/>
<rect width="${w}" height="${h}" rx="${r}" fill="url(#x)"/>
<rect width="${w}" height="${h}" rx="${r}" fill="url(#y)" style="mix-blend-mode:difference"/>
<rect x="${edge}" y="${edge}" width="${w - 2 * edge}" height="${h - 2 * edge}" rx="${Math.max(0, r - edge)}" fill="#808080" style="filter:blur(${edge * 0.6}px)"/>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function useRefraction<T extends HTMLElement>(radius: number, strength = 40, blur = 5) {
  const ref = useRef<T>(null);
  const id = `lg${useId().replace(/[^\w-]/g, '')}`;

  useEffect(() => {
    const el = ref.current;
    const filter = document.getElementById(id);
    const image = filter?.firstElementChild;
    if (!el || !filter || !image || !('userAgentData' in navigator)) return;

    const ro = new ResizeObserver(() => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      for (const node of [filter, image]) {
        node.setAttribute('width', String(w));
        node.setAttribute('height', String(h));
      }
      image.setAttribute('href', displacementMap(w, h, Math.min(radius, h / 2)));
      el.style.backdropFilter = `url(#${id}) blur(${blur}px) saturate(190%) brightness(1.05)`;
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      el.style.backdropFilter = '';
    };
  }, [id, radius, blur]);

  const svg = (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <filter id={id} x="0" y="0" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feImage x="0" y="0" preserveAspectRatio="none" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={strength} xChannelSelector="R" yChannelSelector="B" />
      </filter>
    </svg>
  );

  return [ref, svg] as const;
}
