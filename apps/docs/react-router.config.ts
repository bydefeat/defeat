import type { Config } from "@react-router/dev/config";
import { docsPaths } from "@defeat/docs-kit/routes";

export default {
  appDirectory: "src/app",
  ssr: false,
  prerender: () => docsPaths(),
} satisfies Config;
