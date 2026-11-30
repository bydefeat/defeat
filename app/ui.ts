// Nút chủ đạo (accent), đúng style .btn--accent. Viết bằng Tailwind với thuộc tính tuỳ ý [prop:value]
// nên CSS sinh ra y hệt bản gốc (không bị Tailwind ghép thêm biến ring/shadow vào box-shadow).
// Màu lấy từ @theme trong app.css: --color-accent, --color-accent-deep, --color-on-accent.
export const ACCENT =
  '[background:linear-gradient(180deg,color-mix(in_srgb,var(--color-accent)_84%,#fff)_0%,var(--color-accent)_100%)] text-(--color-on-accent) [box-shadow:inset_0_1px_0_0_#ffffff4d,0_0_0_1px_var(--color-accent-deep),0_1px_2px_0_color-mix(in_srgb,var(--color-accent-deep)_45%,transparent),0_4px_8px_-3px_color-mix(in_srgb,var(--color-accent-deep)_40%,transparent)]';
