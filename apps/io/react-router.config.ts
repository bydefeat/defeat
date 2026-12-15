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
      const paths = [...getStaticPaths()];
      for await (const entry of glob("**/*.mdx", { cwd: "content" })) {
        const url = getUrl(getSlugs(entry.replaceAll("\\", "/")));
        paths.push(url, `/llms.mdx${url}.md`);
      }
      for await (const tab of glob("*/*/*/", { cwd: "content" })) {
        paths.push(`/llms.mdx/${tab.replaceAll("\\", "/").replace(/\/$/, "")}/llms-full.txt`);
      }
      return paths;
    },
  },
} satisfies Config;
