import type { Config } from "@react-router/dev/config";
import { createGetUrl, getSlugs } from "fumadocs-core/source";
import { glob, readdir } from "node:fs/promises";

const getUrl = createGetUrl("/");

export default {
  appDirectory: "src/app",
  ssr: false,
  async prerender({ getStaticPaths }) {
    const paths = [...getStaticPaths()];
    for await (const entry of glob("**/*.mdx", { cwd: "content" })) {
      const url = getUrl(getSlugs(entry));
      paths.push(url, `/llms.mdx${url}.md`);
    }
    for (const kit of await readdir("content", { withFileTypes: true })) {
      if (!kit.isDirectory()) continue;
      const versions = (await readdir(`content/${kit.name}`, { withFileTypes: true })).filter((v) => v.isDirectory());
      const scope = versions.length === 1 ? `${kit.name}/${versions[0].name}` : kit.name;
      paths.push(`/llms.mdx/${scope}/llms-full.txt`);
    }
    return paths;
  },
} satisfies Config;
