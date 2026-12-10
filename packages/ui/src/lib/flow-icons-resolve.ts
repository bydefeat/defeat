import { FLOW_ICON_DEFAULTS, flowIcon, type FlowIcon } from "./flow-icons";
import MAP from "./flow-icons.map.json";

type Map = Record<string, string>;
const { fileNames, fileExtensions, folderNames, languageIds } = MAP as Record<keyof typeof MAP, Map>;

const LANGUAGE_ALIAS: Map = {
  ts: "typescript",
  mts: "typescript",
  tsx: "typescriptreact",
  js: "javascript",
  mjs: "javascript",
  jsx: "javascriptreact",
  bash: "shellscript",
  sh: "shellscript",
  shell: "shellscript",
  zsh: "shellscript",
  md: "markdown",
  yml: "yaml",
  txt: "plaintext",
  text: "plaintext",
};

function fileIcon(name: string) {
  if (fileNames[name]) return fileNames[name];
  const parts = name.split(".");
  for (let i = 1; i < parts.length; i++) {
    const icon = fileExtensions[parts.slice(i).join(".")];
    if (icon) return icon;
  }
}

export function flowIconName(title: string | undefined, lang: string | undefined, tree = false): FlowIcon {
  const path = title?.trim() ?? "";
  if (path && !/\s/.test(path) && /[./]/.test(path)) {
    const folder = path.endsWith("/");
    const name = path.replace(/\/+$/, "").split("/").pop()!.toLowerCase();
    const icon = folder ? folderNames[name] : fileIcon(name);
    if (icon) return icon as FlowIcon;
    if (folder) return FLOW_ICON_DEFAULTS.folder;
  }
  if (tree) return FLOW_ICON_DEFAULTS.folder;
  const language = lang ? (LANGUAGE_ALIAS[lang] ?? lang) : "";
  return (languageIds[language] as FlowIcon | undefined) ?? FLOW_ICON_DEFAULTS.file;
}

export const flowIconUrl = (title: string | undefined, lang: string | undefined, tree = false) => flowIcon(flowIconName(title, lang, tree));
