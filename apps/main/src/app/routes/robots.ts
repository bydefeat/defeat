import { site } from "~/config/site";

const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

export const loader = () =>
  new Response(
    `User-agent: *
Allow: /

${AI_BOTS.map((bot) => `User-agent: ${bot}`).join("\n")}
Allow: /

Sitemap: ${site.url}/sitemap.xml
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
