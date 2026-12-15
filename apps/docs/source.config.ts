import { defineConfig } from "fumadocs-mdx/config";
import type { Code, Root } from "mdast";
import { visit } from "unist-util-visit";
import { defeatscriptLangs } from "./src/lib/defeatscript.grammar";

const DS_CALL = /\$[!#]?[A-Za-z_]/;

function remarkDefeatScript() {
  return (tree: Root) =>
    visit(tree, "code", (node: Code) => {
      if ((!node.lang || node.lang === "text") && DS_CALL.test(node.value)) node.lang = "defeatscript";
    });
}

export default defineConfig({
  mdxOptions: {
    remarkPlugins: (v) => [remarkDefeatScript, ...v],
    rehypeCodeOptions: {
      langs: defeatscriptLangs,
    },
  },
});
