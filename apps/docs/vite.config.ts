import { mdx } from "@defeat/docs-kit/vite";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, lazyPlugins } from "vite-plus";

export default defineConfig({
  publicDir: "../../packages/ui/public",
  plugins: lazyPlugins(() => [mdx(), tailwindcss(), reactRouter()]),
  resolve: {
    tsconfigPaths: true,
  },
});
