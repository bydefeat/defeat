import type { Config } from "@react-router/dev/config";
import { contentPaths } from "@defeat/docs-kit/paths";

export default {
  appDirectory: "src/app",
  ssr: false,
  prerender: () => contentPaths("content"),
} satisfies Config;
