import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { defeatscript } from "~/lib/defeatscript.grammar";

let highlighter: Promise<HighlighterCore> | undefined;

export const dsHighlighter = () =>
  (highlighter ??= createHighlighterCore({
    themes: [import("@shikijs/themes/github-light"), import("@shikijs/themes/github-dark")],
    langs: [defeatscript],
    engine: createJavaScriptRegexEngine(),
  }));
