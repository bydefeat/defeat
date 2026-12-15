import type { Lang } from "~/lib/i18n";

export type Package = {
  slug: string;
  title: string;
  npm: string;
  repo: string;
  icon: string;
  description: Record<Lang, string>;
  tagline: Record<Lang, string>;
};

/** The packages documented here, in the order of the package switcher */
export const catalog: Package[] = [
  {
    slug: "defeatscript",
    title: "DefeatScript",
    npm: "@bydefeat/defeatscript",
    repo: "https://github.com/bydefeat/DefeatScript",
    icon: "/tech/discord.svg",
    tagline: { vi: "Ngôn ngữ và runtime", en: "Language and runtime" },
    description: {
      vi: "Ngôn ngữ low-code viết bot Discord: được kiểm tra trước khi chạy, hơn 1100 hàm, gateway riêng, chế độ sandbox.",
      en: "The low-code language for Discord bots: checked before it runs, over 1100 functions, its own gateway, sandbox mode.",
    },
  },
  {
    slug: "defeat-db",
    title: "DefeatDB",
    npm: "@bydefeat/defeat.db",
    repo: "https://github.com/bydefeat/DefeatDB",
    icon: "/tech/postgresql.svg",
    tagline: { vi: "Cơ sở dữ liệu", en: "Database" },
    description: {
      vi: "Cơ sở dữ liệu cho DefeatScript: SQLite, PostgreSQL, MySQL, MongoDB, transaction và bảng xếp hạng.",
      en: "The database extension: SQLite, PostgreSQL, MySQL, MongoDB, transactions and leaderboards.",
    },
  },
  {
    slug: "defeat-canvas",
    title: "DefeatCanvas",
    npm: "@bydefeat/defeat.canvas",
    repo: "https://github.com/bydefeat/DefeatCanvas",
    icon: "/tech/figma.svg",
    tagline: { vi: "Tạo ảnh", en: "Image generation" },
    description: {
      vi: "Tạo ảnh cho DefeatScript: rank card, welcome card, text box, GIF, Lottie và gradient CSS.",
      en: "The image extension: rank and welcome cards, text boxes, GIF, Lottie and CSS gradients.",
    },
  },
  {
    slug: "defeat-lsp",
    title: "DefeatLSP",
    npm: "@bydefeat/defeat.lsp",
    repo: "https://github.com/bydefeat/DefeatLSP",
    icon: "/tech/typescript.svg",
    tagline: { vi: "Editor", en: "Editor support" },
    description: {
      vi: "Language server và extension VS Code: báo lỗi, gợi ý, quick fix và tra cứu hàm ngay trong editor.",
      en: "The language server and VS Code extension: diagnostics, completion, quick fixes and function lookup in your editor.",
    },
  },
];

export const packageOf = (slug?: string) => catalog.find((p) => p.slug === slug);
