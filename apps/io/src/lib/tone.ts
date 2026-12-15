const DARK_GLYPH = new Set([
  "codex",
  "openai",
  "github",
  "ai-xai",
  "mail-resend",
  "ai-openai",
  "ai-openrouter",
  "android",
  "apple",
  "nextdotjs",
]);
const LIGHT_GLYPH = new Set([
  "ai-cursor",
  "ai-github-copilot",
  "astro",
  "aws",
  "better-auth",
  "deno",
  "drizzle-orm",
  "model-context-protocol",
]);

export const techTone = (src: string) => {
  const i = src.replace(/^\/tech\//, "").replace(/\.svg$/, "");
  return DARK_GLYPH.has(i)
    ? "dark:invert dark:hue-rotate-180"
    : LIGHT_GLYPH.has(i)
      ? "invert hue-rotate-180 dark:invert-0 dark:hue-rotate-0"
      : "";
};
