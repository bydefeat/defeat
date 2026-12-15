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
      const paths = new Set([...getStaticPaths(), "/api/search/vi", "/api/search/en"]);
      // content/<lang>/<package>/guide/...: the same URL in every language, the reader's language is picked in the browser
      for await (const entry of glob("*/**/*.mdx", { cwd: "content" })) {
        const [lang, ...rest] = entry.replaceAll("\\", "/").split("/");
        const url = getUrl(getSlugs(rest.join("/"))).replace(/\/$/, "") || "/";
        paths.add(url);
        paths.add(`/llms.mdx${lang === "vi" ? "" : `/${lang}`}${url}.md`);
      }
      return [...paths];
    },
  },
} satisfies Config;
