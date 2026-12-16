import mdx from "@mdx-js/rollup";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";
import { defineConfig, lazyPlugins } from "vite-plus";

export default defineConfig({
  publicDir: "../../packages/ui/public",
  plugins: lazyPlugins(() => [
    tailwindcss(),
    {
      enforce: "pre",
      ...mdx({
        remarkPlugins: [remarkFrontmatter, [remarkMdxFrontmatter, { name: "meta" }], remarkGfm],
      }),
    },
    reactRouter(),
  ]),
  resolve: {
    tsconfigPaths: true,
  },
  ssr: { noExternal: ["defeat-icons-react"] },
});
