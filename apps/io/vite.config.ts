import { flowIconUrl } from "../../packages/ui/src/lib/flow-icons-resolve";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { rehypeCodeDefaultOptions } from "fumadocs-core/mdx-plugins";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import type { ShikiTransformer } from "shiki";
import { defineConfig, lazyPlugins } from "vite-plus";

const TREE = /^-+\| /m;

const flowIconTransformer: ShikiTransformer = {
  name: "flow-icon",
  pre(pre) {
    const title = this.options.meta?.title as string | undefined;
    const src = flowIconUrl(title, this.options.lang, TREE.test(this.source));
    pre.properties.icon = `<img src="${src}" alt="" width="14" height="14" style="width:14px;height:14px">`;
  },
};

export default defineConfig({
  publicDir: "../../packages/ui/public",
  plugins: lazyPlugins(() => [
    fumadocsMdx({
      globalOptions: {
        mdxOptions: {
          rehypeCodeOptions: {
            icon: false,
            transformers: [...(rehypeCodeDefaultOptions.transformers ?? []), flowIconTransformer],
          },
        },
      },
    }),
    tailwindcss(),
    reactRouter(),
  ]),
  resolve: {
    tsconfigPaths: true,
  },
  ssr: { noExternal: ["defeat-icons-react"] },
});
