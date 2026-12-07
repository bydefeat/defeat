import type { Config } from "@react-router/dev/config";
import { PAGES } from "./src/config/pages";

export default {
  appDirectory: "src/app",
  ssr: false,
  prerender: ({ getStaticPaths }) => [...new Set([...getStaticPaths(), ...PAGES])],
} satisfies Config;
