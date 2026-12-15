import type { Config } from "@react-router/dev/config";
import { createGetUrl, getSlugs } from "fumadocs-core/source";
import { glob, readdir } from "node:fs/promises";

const getUrl = createGetUrl("/");

export default {
  appDirectory: "src/app",
  ssr: false,
  prerender: {
    // Sequential on purpose: the 5 MB search index shares one Node process with every page render, and at any
    // parallelism its request can exceed React Router's hardcoded 10s prerender timeout.
    concurrency: 1,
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
