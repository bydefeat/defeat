import type { Config } from "@react-router/dev/config";
import { createGetUrl, getSlugs } from "fumadocs-core/source";
import { availableParallelism } from "node:os";
import { glob, readFile } from "node:fs/promises";

const getUrl = createGetUrl("/");

export default {
  appDirectory: "src/app",
  ssr: false,
  prerender: {
    concurrency: availableParallelism(),
    async paths({ getStaticPaths }) {
      const paths = new Set([...getStaticPaths(), "/api/search"]);
      for await (const entry of glob("**/*.mdx", { cwd: "content" })) {
        const url = getUrl(getSlugs(entry.replaceAll("\\", "/"))).replace(/\/$/, "") || "/";
        paths.add(url);
        paths.add(`/llms.mdx${url}.md`);
        if (url !== "/") paths.add(`/${url.split("/")[1]}`);
      }
      const { nav } = JSON.parse(await readFile("src/generated/nav.json", "utf8")) as { nav: Record<string, Record<string, string[]>> };
      for (const [pkg, tabs] of Object.entries(nav))
        for (const [tab, names] of Object.entries(tabs)) {
          paths.add(`/${pkg}/${tab}`);
          paths.add(`/llms.mdx/${pkg}/${tab}.md`);
          for (const n of names)
            if (!n.startsWith("---")) {
              const slug = n.replace(/^\$/, "").toLowerCase();
              paths.add(`/${pkg}/${tab}/${slug}`);
              paths.add(`/llms.mdx/${pkg}/${tab}/${slug}.md`);
            }
        }
      return [...paths];
    },
  },
} satisfies Config;
