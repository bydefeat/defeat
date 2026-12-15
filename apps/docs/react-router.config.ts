import type { Config } from "@react-router/dev/config";
import { createGetUrl, getSlugs } from "fumadocs-core/source";
import { availableParallelism } from "node:os";
import { glob } from "node:fs/promises";

const getUrl = createGetUrl("/");

export default {
  appDirectory: "src/app",
  ssr: false,
  prerender: {
    concurrency: availableParallelism(),
    async paths({ getStaticPaths }) {
      const paths = [...getStaticPaths(), "/en"];
      // content/<lang>/<package>/<tab>/...: Vietnamese at /, English under /en
      for await (const entry of glob("*/**/*.mdx", { cwd: "content" })) {
        const [lang, ...rest] = entry.replaceAll("\\", "/").split("/");
        const url = `${lang === "vi" ? "" : `/${lang}`}${getUrl(getSlugs(rest.join("/")))}`.replace(/\/$/, "") || "/";
        paths.push(url);
        // Markdown copies of the guides (the generated reference pages have none)
        if (rest[1] === "guide") paths.push(`/llms.mdx${url}.md`);
      }
      return paths;
    },
  },
} satisfies Config;
