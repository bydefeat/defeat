import type { Config } from "@react-router/dev/config";
import { createGetUrl, getSlugs } from "fumadocs-core/source";
import { availableParallelism } from "node:os";
import { glob, readdir } from "node:fs/promises";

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
      for (const dir of await readdir("content", { withFileTypes: true })) {
        if (dir.isDirectory()) paths.push(`/llms.mdx/${dir.name}/llms-full.txt`);
      }
      return paths;
    },
  },
} satisfies Config;
