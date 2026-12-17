import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { defineConfig, lazyPlugins } from "vite-plus";

export default defineConfig({
  publicDir: "../../packages/ui/public",
  plugins: lazyPlugins(() => [fumadocsMdx(), tailwindcss(), reactRouter()]),
  resolve: {
    tsconfigPaths: true,
    dedupe: ["react", "react-dom", "lucide-react"],
  },
  ssr: { noExternal: ["defeat-icons-react"] },
});
