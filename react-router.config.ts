import type { Config } from "@react-router/dev/config";

export default {
  appDirectory: "src/app",
  // Frontend only: no server at runtime. Every route is prerendered to static HTML at build time.
  ssr: false,
  prerender: true,
} satisfies Config;
