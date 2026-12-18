export type Package = {
  slug: string;
  title: string;
  npm: string;
  repo: string;
  icon: string;
  description: string;
  tagline: string;
};

export const catalog: Package[] = [
  {
    slug: "defeatscript",
    title: "DefeatScript",
    npm: "@bydefeat/defeatscript",
    repo: "https://github.com/bydefeat/DefeatScript",
    icon: "/products/defeatscript/icon.svg",
    tagline: "Language and runtime",
    description: "The low-code language for Discord bots: checked before it runs, over 1100 functions, its own gateway, sandbox mode.",
  },
  {
    slug: "defeat-db",
    title: "DefeatDB",
    npm: "@bydefeat/defeat.db",
    repo: "https://github.com/bydefeat/DefeatDB",
    icon: "/products/defeat-db/icon.svg",
    tagline: "Database",
    description:
      "The database extension: SQLite, PostgreSQL, MySQL, MariaDB, libSQL/Turso, MongoDB, Redis, Deno KV, transactions and leaderboards.",
  },
  {
    slug: "defeat-canvas",
    title: "DefeatCanvas",
    npm: "@bydefeat/defeat.canvas",
    repo: "https://github.com/bydefeat/DefeatCanvas",
    icon: "/products/defeat-canvas/icon.svg",
    tagline: "Image generation",
    description: "The image extension: rank and welcome cards, text boxes, GIF, Lottie and CSS gradients.",
  },
  {
    slug: "defeat-music",
    title: "DefeatMusic",
    npm: "@bydefeat/defeat.music",
    repo: "https://github.com/bydefeat/DefeatMusic",
    icon: "/products/defeat-music/icon.svg",
    tagline: "Music playback",
    description: "The music extension: Lavalink v4 playback, queues, loop modes, filters and track events, with no dependencies.",
  },
  {
    slug: "defeat-linked",
    title: "DefeatLinked",
    npm: "@bydefeat/defeat.linked",
    repo: "https://github.com/bydefeat/DefeatLinked",
    icon: "/products/defeat-linked/icon.svg",
    tagline: "Linked roles",
    description: "Discord linked roles: the OAuth2 flow, encrypted tokens and role connection metadata, set from DefeatScript.",
  },
  {
    slug: "defeat-minecraft",
    title: "DefeatMinecraft",
    npm: "@bydefeat/defeat.minecraft",
    repo: "https://github.com/bydefeat/DefeatMinecraft",
    icon: "/products/defeat-minecraft/icon.svg",
    tagline: "Minecraft",
    description:
      "Minecraft servers and players: Java and Bedrock status, Query, RCON, the server management protocol, Mojang profiles and server events, with no dependencies.",
  },
  {
    slug: "defeat-giveaways",
    title: "DefeatGiveaways",
    npm: "@bydefeat/defeat.giveaways",
    repo: "https://github.com/bydefeat/DefeatGiveaways",
    icon: "/products/defeat-giveaways/icon.svg",
    tagline: "Giveaways",
    description: "Giveaways with an Enter button: timed draws that survive restarts, entry requirements, rerolls and end events, with no dependencies.",
  },
  {
    slug: "defeat-topgg",
    title: "DefeatTopgg",
    npm: "@bydefeat/defeat.topgg",
    repo: "https://github.com/bydefeat/DefeatTopgg",
    icon: "/products/defeat-topgg/icon.svg",
    tagline: "Top.gg votes",
    description: "Top.gg votes and stats: a vote webhook with a vote event, vote checks, and server count posting, with no dependencies.",
  },
  {
    slug: "defeat-lsp",
    title: "DefeatLSP",
    npm: "@bydefeat/defeat.lsp",
    repo: "https://github.com/bydefeat/DefeatLSP",
    icon: "/products/defeat-lsp/icon.svg",
    tagline: "Editor support",
    description: "The language server and VS Code extension: diagnostics, completion, quick fixes and function lookup in your editor.",
  },
  {
    slug: "defeat-mcp",
    title: "DefeatMCP",
    npm: "@bydefeat/defeat.mcp",
    repo: "https://github.com/bydefeat/DefeatMCP",
    icon: "/products/defeat-mcp/icon.svg",
    tagline: "AI tools",
    description:
      "A Model Context Protocol server: AI assistants search the functions and docs, check DefeatScript and run it in a sandbox.",
  },
  {
    slug: "defeat-studio",
    title: "DefeatStudio",
    npm: "@bydefeat/defeat.studio",
    repo: "https://github.com/bydefeat/DefeatStudio",
    icon: "/products/defeat-studio/icon.svg",
    tagline: "Visual studio",
    description:
      "A local visual studio: design messages, build commands from flows and try them on a simulated Discord with a trace of every call.",
  },
];

export type Upcoming = Pick<Package, "slug" | "title" | "icon" | "tagline" | "description">;

export const upcoming: Upcoming[] = [];

export const packageOf = (slug?: string) => catalog.find((p) => p.slug === slug);
