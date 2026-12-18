import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import { createHighlighter } from "shiki";
import { siDeno, siMariadb, siMongodb, siMysql, siPostgresql, siRedis, siSqlite, siTurso } from "simple-icons";
import { defeatscript } from "../../apps/docs/src/lib/defeatscript.grammar.ts";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const DEFEAT = process.argv[2] ?? "B:/Development/Defeat";
const font = (file: string, weight: number, name: string) => ({
  name,
  weight: weight as 400,
  style: "normal" as const,
  data: readFileSync(file),
});
const fonts = [
  ...[400, 500, 600].map((w) => font(path(`node_modules/@fontsource/geist/files/geist-latin-${w}-normal.woff`), w, "Geist")),
  font(path("node_modules/@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff"), 400, "Mono"),
];

type Node = { type: string; props: Record<string, unknown> };
type Child = Node | string;
const h = (type: string, style: Record<string, unknown>, ...children: Child[]): Node => ({ type, props: { style, children } });
const img = (src: string, style: Record<string, unknown>): Node => ({ type: "img", props: { src, style } });
const uri = (svg: string | Buffer) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
const file = (path: string) => uri(readFileSync(path));

const LOGO = file(path("../../packages/ui/public/defeat-logo.svg"));
const WORDMARK = file(path("../../packages/ui/public/defeat-text.svg"));
const icon = (repo: string) => file(`${DEFEAT}/${repo}/.github/icon.svg`);
const PARTY = file(path("party.svg"));

const highlighter = await createHighlighter({ themes: ["github-dark"], langs: [defeatscript as never] });

const panel = (title: string, ...body: Child[]) =>
  h(
    "div",
    { display: "flex", flexDirection: "column", background: "#111113", border: "1px solid #27272a", borderRadius: 14, overflow: "hidden" },
    h("div", { display: "flex", padding: "11px 18px", borderBottom: "1px solid #27272a", color: "#71717a", fontSize: 14 }, title),
    ...body,
  );

const code = (src: string, mark?: string) =>
  h(
    "div",
    { display: "flex", flexDirection: "column", padding: "16px 20px", fontFamily: "Mono", fontSize: 15, lineHeight: 1.7 },
    ...highlighter.codeToTokens(src, { lang: "defeatscript" as never, theme: "github-dark" }).tokens.map((line) =>
      h(
        "div",
        { display: "flex", whiteSpace: "pre" },
        ...line.flatMap((t) => {
          if (!mark || !t.content.includes(mark)) return [h("span", { color: t.color }, t.content)];
          const [before, after] = t.content.split(mark);
          return [
            h("span", { color: t.color }, before),
            h("span", { color: t.color, borderBottom: "2px dotted #e2b93d" }, mark),
            h("span", { color: t.color }, after),
          ];
        }),
      ),
    ),
  );

const CHECK = uri(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M6.2 11.6 2.8 8.2l1.1-1.1 2.3 2.3 5.9-5.9 1.1 1.1z" fill="#fff"/></svg>',
);
const message = (...body: Child[]) =>
  h(
    "div",
    { display: "flex", gap: 14, padding: "16px 18px", background: "#313338", borderRadius: 14, border: "1px solid #3f4147" },
    img(icon("DefeatScript"), { width: 40, height: 40, borderRadius: 20 }),
    h(
      "div",
      { display: "flex", flexDirection: "column", gap: 4, fontSize: 15, color: "#dbdee1" },
      h(
        "div",
        { display: "flex", alignItems: "center", gap: 6 },
        h("div", { color: "#f2f3f5", fontSize: 16, fontWeight: 500 }, "Defeat"),
        h(
          "div",
          { display: "flex", alignItems: "center", gap: 2, background: "#5865f2", borderRadius: 4, padding: "1px 5px 1px 3px", height: 16 },
          img(CHECK, { width: 12, height: 12 }),
          h("div", { color: "#fff", fontSize: 10, fontWeight: 600 }, "APP"),
        ),
        h("div", { color: "#949ba4", fontSize: 12 }, "Today at 12:00"),
      ),
      ...body,
    ),
  );
const mention = (name: string) =>
  h("span", { background: "rgba(88,101,242,0.3)", color: "#c9cdfb", borderRadius: 3, padding: "0 2px", fontWeight: 500 }, `@${name}`);
const embed = (color: string, ...body: Child[]) =>
  h(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      gap: 6,
      background: "#2b2d31",
      borderLeft: `4px solid ${color}`,
      borderRadius: 4,
      padding: "10px 16px 12px 12px",
      width: 340,
      fontSize: 14,
    },
    ...body,
  );

const page = (repo: string, title: string, tagline: string, visual: Node, titleSize = 68) =>
  h(
    "div",
    {
      display: "flex",
      width: 1280,
      height: 640,
      background: "#0a0a0a",
      padding: "64px 72px",
      gap: 50,
      fontFamily: "Geist",
      color: "#fafafa",
    },
    h(
      "div",
      { display: "flex", flexDirection: "column", justifyContent: "space-between", width: 466, flexShrink: 0 },
      h(
        "div",
        { display: "flex", alignItems: "center", gap: 12 },
        img(LOGO, { width: 32, height: 28 }),
        img(WORDMARK, { width: 102, height: 21 }),
      ),
      h(
        "div",
        { display: "flex", flexDirection: "column" },
        img(icon(repo), { width: 112, height: 112, marginLeft: -6 }),
        h("div", { fontSize: titleSize, fontWeight: 600, letterSpacing: -2.5, marginTop: 22, lineHeight: 1 }, title),
        h("div", { fontSize: 27, color: "#a1a1aa", marginTop: 20, lineHeight: 1.4 }, tagline),
      ),
      h("div", { display: "flex", fontSize: 20, color: "#71717a" }, `github.com/bydefeat/${repo}`),
    ),
    h("div", { display: "flex", flexDirection: "column", justifyContent: "center", width: 620, flexShrink: 0 }, visual),
  );

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const dbChip = (s: { title: string; hex: string; path: string }) => {
  const color = lum(`#${s.hex}`) < 0.25 ? "#d4d4d8" : `#${s.hex}`; // dark brand marks stay readable on black
  return h(
    "div",
    {
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "7px 12px",
      border: "1px solid #27272a",
      borderRadius: 999,
      fontSize: 15,
      color: "#d4d4d8",
    },
    img(uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${color}" d="${s.path}"/></svg>`), {
      width: 16,
      height: 16,
    }),
    s.title === "Deno" ? "Deno KV" : s.title,
  );
};

const avatar = uri(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#f2a65a"/><circle cx="50" cy="40" r="18" fill="#fff" fill-opacity=".9"/><path d="M18 88a32 28 0 0 1 64 0" fill="#fff" fill-opacity=".9"/></svg>',
);

const pages: Record<string, Node> = {
  DefeatScript: page(
    "DefeatScript",
    "DefeatScript",
    "A small, fast scripting language for Discord bots.",
    h(
      "div",
      { display: "flex", flexDirection: "column", gap: 16 },
      panel(
        "commands/profile.ds",
        code("$title[Profile]\n$description[Hello <@$authorID>]\n$addField[Coins;$getUserVar[coins;;0];true]\n$color[#5865F2]"),
      ),
      message(
        embed(
          "#5865F2",
          h("div", { color: "#f2f3f5", fontSize: 16, fontWeight: 600 }, "Profile"),
          h("div", { display: "flex", whiteSpace: "pre-wrap" }, "Hello ", mention("alex")),
          h("div", { color: "#f2f3f5", fontWeight: 600, marginTop: 2 }, "Coins"),
          h("div", {}, "1250"),
        ),
      ),
    ),
  ),
  DefeatDB: page(
    "DefeatDB",
    "DefeatDB",
    "Variables, leaderboards and cooldowns for DefeatScript, on the database you already run.",
    h(
      "div",
      { display: "flex", flexDirection: "column", gap: 16 },
      panel("commands/daily.ds", code("$userCooldown[daily;1d;Come back tomorrow]\nYou now have $incrementVar[user;coins;100] coins")),
      message(h("div", {}, "You now have 1350 coins")),
      h(
        "div",
        { display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 },
        ...[siSqlite, siPostgresql, siMysql, siMariadb, siTurso, siMongodb, siRedis, siDeno].map(dbChip),
      ),
    ),
  ),
  DefeatCanvas: page(
    "DefeatCanvas",
    "DefeatCanvas",
    "Cards, drawing, text and animated GIFs for DefeatScript.",
    h(
      "div",
      { display: "flex", flexDirection: "column", gap: 16 },
      panel(
        "commands/card.ds",
        code(
          "$createCanvas[card;800;300;linear-gradient(#5865f2, #eb459e)]\n$avatarCircle[$authorID;40;50;200;6;white]\n$textBox[**$username** <#ffd166>Lv. 12</>;270;60;490]\n$progressBar[270;200;490;36;72;100;#ffd166]",
        ),
      ),
      h(
        "div",
        {
          display: "flex",
          width: 600,
          height: 225,
          borderRadius: 14,
          backgroundImage: "linear-gradient(180deg, #5865f2, #eb459e)",
          position: "relative",
        },
        img(avatar, { position: "absolute", left: 30, top: 37, width: 150, height: 150, borderRadius: 75, border: "4.5px solid white" }),
        h(
          "div",
          { position: "absolute", left: 202, top: 52, display: "flex", alignItems: "baseline", gap: 14, fontSize: 36, color: "white" },
          h("span", { fontWeight: 600 }, "alex"),
          h("span", { color: "#ffd166", fontWeight: 500 }, "Lv. 12"),
        ),
        h(
          "div",
          {
            position: "absolute",
            left: 202,
            top: 150,
            width: 368,
            height: 27,
            borderRadius: 14,
            background: "rgba(0,0,0,0.33)",
            display: "flex",
          },
          h("div", { width: "72%", height: 27, borderRadius: 14, background: "#ffd166" }),
        ),
      ),
    ),
  ),
  DefeatLSP: page(
    "DefeatLSP",
    "DefeatLSP",
    "Language server and VS Code extension for DefeatScript.",
    h(
      "div",
      { display: "flex", flexDirection: "column" },
      panel(
        "commands/profile.ds",
        code("$titel[Profile]\n$description[Hello <@$authorID>]\n$color[#5865F2]", "$titel"),
        h(
          "div",
          {
            display: "flex",
            flexDirection: "column",
            margin: "0 20px 20px",
            background: "#18181b",
            border: "1px solid #3f3f46",
            borderRadius: 8,
            fontSize: 15,
          },
          h(
            "div",
            { display: "flex", flexDirection: "column", gap: 6, padding: "12px 14px" },
            h("div", { display: "flex", color: "#e4e4e7" }, "Unknown function $titel, did you mean $title?"),
            h("div", { display: "flex", color: "#71717a", fontSize: 13 }, "defeatscript(unknown-function)"),
          ),
          h(
            "div",
            { display: "flex", gap: 18, padding: "9px 14px", borderTop: "1px solid #3f3f46", color: "#60a5fa", fontSize: 14 },
            h("span", {}, "Quick Fix: Change to $title"),
            h("span", { color: "#71717a" }, "View Problem"),
          ),
        ),
      ),
    ),
  ),
  DefeatMusic: page(
    "DefeatMusic",
    "DefeatMusic",
    "Lavalink music, queues and filters for DefeatScript.",
    h(
      "div",
      { display: "flex", flexDirection: "column", gap: 16 },
      panel(
        "commands/play.ds",
        code(
          "$onlyIf[$voiceID;Join a voice channel first]\n$playTrack[$voiceID;$message]\n$toggleFilters[bassboost]\nQueued **$trackInfo[title;-1]**",
        ),
      ),
      h(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          background: "#111113",
          border: "1px solid #27272a",
          borderRadius: 14,
          padding: "20px 22px",
          gap: 16,
        },
        h(
          "div",
          { display: "flex", alignItems: "center", gap: 18 },
          img(icon("DefeatMusic"), { width: 84, height: 84, borderRadius: 12 }),
          h(
            "div",
            { display: "flex", flexDirection: "column", flexGrow: 1, gap: 4 },
            h("div", { display: "flex", color: "#ff1f7a", fontSize: 13, fontWeight: 600, letterSpacing: 1 }, "NOW PLAYING"),
            h("div", { display: "flex", fontSize: 22, fontWeight: 600, color: "#fafafa" }, "Neon Skyline"),
            h("div", { display: "flex", fontSize: 16, color: "#a1a1aa" }, "Aurora Drive"),
          ),
          h(
            "div",
            { display: "flex", padding: "5px 10px", border: "1px solid #27272a", borderRadius: 999, fontSize: 13, color: "#d4d4d8" },
            "bassboost",
          ),
        ),
        h(
          "div",
          { display: "flex", flexDirection: "column", gap: 6 },
          h(
            "div",
            { display: "flex", height: 6, borderRadius: 3, background: "#27272a" },
            h("div", { width: "42%", height: 6, borderRadius: 3, background: "#ff1f7a" }),
          ),
          h(
            "div",
            { display: "flex", justifyContent: "space-between", fontSize: 13, color: "#71717a" },
            h("span", {}, "1:42"),
            h("span", {}, "4:03"),
          ),
        ),
        h(
          "div",
          { display: "flex", flexDirection: "column", borderTop: "1px solid #27272a", paddingTop: 10 },
          ...[
            ["1", "Lowlight", "Paper Coast", "3:18"],
            ["2", "Afterglow", "Nova Lane", "4:41"],
          ].map(([n, title, author, time]) =>
            h(
              "div",
              { display: "flex", alignItems: "center", gap: 14, padding: "5px 0", fontSize: 15 },
              h("span", { color: "#71717a", width: 12 }, n as string),
              h("span", { color: "#e4e4e7", fontWeight: 500 }, title as string),
              h("span", { color: "#71717a", flexGrow: 1 }, author as string),
              h("span", { color: "#71717a" }, time as string),
            ),
          ),
        ),
      ),
    ),
  ),
  DefeatLinked: page(
    "DefeatLinked",
    "DefeatLinked",
    "Discord linked roles: OAuth2 and role connection metadata for DefeatScript.",
    h(
      "div",
      { display: "flex", flexDirection: "column", gap: 16 },
      panel("events/linked.ds", code('$setRoleConnection[;{"level":$getUserVar[level],"verified":true}]\nLinked as **$username**')),
      h(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          background: "#111113",
          border: "1px solid #27272a",
          borderRadius: 14,
          padding: "20px 22px",
          gap: 14,
        },
        h(
          "div",
          { display: "flex", alignItems: "center", gap: 18 },
          img(icon("DefeatLinked"), { width: 72, height: 72, borderRadius: 12 }),
          h(
            "div",
            { display: "flex", flexDirection: "column", flexGrow: 1, gap: 4 },
            h("div", { display: "flex", color: "#22d3ee", fontSize: 13, fontWeight: 600, letterSpacing: 1 }, "LINKED ROLE"),
            h("div", { display: "flex", fontSize: 22, fontWeight: 600, color: "#fafafa" }, "Verified Player"),
            h("div", { display: "flex", fontSize: 16, color: "#a1a1aa" }, "Defeat Arena · player"),
          ),
        ),
        h(
          "div",
          { display: "flex", flexDirection: "column", borderTop: "1px solid #27272a", paddingTop: 8 },
          ...[
            ["Level at least 10", "12"],
            ["Verified", "Yes"],
            ["Member for 30 days", "41 days"],
          ].map(([rule, value]) =>
            h(
              "div",
              { display: "flex", alignItems: "center", gap: 12, padding: "6px 0", fontSize: 15 },
              img(
                uri(
                  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
                ),
                { width: 16, height: 16 },
              ),
              h("span", { color: "#e4e4e7", flexGrow: 1 }, rule as string),
              h("span", { color: "#71717a" }, value as string),
            ),
          ),
        ),
      ),
    ),
  ),
  DefeatMinecraft: page(
    "DefeatMinecraft",
    "DefeatMinecraft",
    "Minecraft server status, player profiles and RCON for DefeatScript.",
    h(
      "div",
      { display: "flex", flexDirection: "column", gap: 16 },
      panel(
        "commands/status.ds",
        code(
          "$onlyIf[$mcOnline[play.example.net];Server is offline]\nOnline: **$mcStatus[play.example.net;players.online]**\n$mcRcon[main;say Hello from Discord]",
        ),
      ),
      h(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          background: "#111113",
          border: "1px solid #27272a",
          borderRadius: 14,
          padding: "20px 22px",
          gap: 14,
        },
        h(
          "div",
          { display: "flex", alignItems: "center", gap: 18 },
          img(icon("DefeatMinecraft"), { width: 72, height: 72, borderRadius: 12 }),
          h(
            "div",
            { display: "flex", flexDirection: "column", flexGrow: 1, gap: 4 },
            h("div", { display: "flex", color: "#4ade80", fontSize: 13, fontWeight: 600, letterSpacing: 1 }, "ONLINE · 38 MS"),
            h("div", { display: "flex", fontSize: 22, fontWeight: 600, color: "#fafafa" }, "play.example.net"),
            h("div", { display: "flex", fontSize: 16, color: "#a1a1aa" }, "A Defeat survival server · 1.21.11"),
          ),
          h(
            "div",
            { display: "flex", padding: "5px 10px", border: "1px solid #27272a", borderRadius: 999, fontSize: 13, color: "#d4d4d8" },
            "42 / 100",
          ),
        ),
        h(
          "div",
          { display: "flex", gap: 10, borderTop: "1px solid #27272a", paddingTop: 12, fontSize: 14, color: "#a1a1aa" },
          ...["Steve", "Alex", "Notch", "Herobrine"].map((n) =>
            h("span", { display: "flex", padding: "4px 10px", background: "#18181b", border: "1px solid #27272a", borderRadius: 8 }, n),
          ),
        ),
      ),
    ),
  ),
  DefeatMCP: page(
    "DefeatMCP",
    "DefeatMCP",
    "A Model Context Protocol server: AI assistants read the docs, then write and check DefeatScript.",
    h(
      "div",
      { display: "flex", flexDirection: "column", gap: 16 },
      panel("terminal", code("claude mcp add defeat -- npx -y @bydefeat/defeat.mcp")),
      h(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          background: "#111113",
          border: "1px solid #27272a",
          borderRadius: 14,
          padding: "20px 22px",
          gap: 12,
        },
        h(
          "div",
          { display: "flex", alignItems: "center", gap: 14 },
          img(icon("DefeatMCP"), { width: 56, height: 56, borderRadius: 10 }),
          h(
            "div",
            { display: "flex", flexDirection: "column", gap: 4 },
            h("div", { display: "flex", color: "#a1a1aa", fontSize: 13, fontWeight: 600, letterSpacing: 1 }, "TOOL CALL"),
            h("div", { display: "flex", fontSize: 20, fontWeight: 600, color: "#fafafa" }, "check_code"),
          ),
        ),
        h(
          "div",
          { display: "flex", flexDirection: "column", gap: 8, borderTop: "1px solid #27272a", paddingTop: 12, fontSize: 15 },
          h("div", { display: "flex", color: "#e4e4e7" }, "Unknown function $titel, did you mean $title?"),
          h("div", { display: "flex", color: "#71717a", fontSize: 13 }, "unknown-function · line 1, column 1"),
        ),
        h(
          "div",
          { display: "flex", gap: 8, flexWrap: "wrap", fontSize: 13, color: "#d4d4d8" },
          ...["search_functions", "get_function", "run_code", "read_docs"].map((t) =>
            h("span", { display: "flex", padding: "4px 10px", border: "1px solid #27272a", borderRadius: 999 }, t),
          ),
        ),
      ),
    ),
  ),
  DefeatStudio: page(
    "DefeatStudio",
    "DefeatStudio",
    "A local web studio for DefeatScript bots: design messages, wire flows, test in a simulated Discord.",
    h(
      "div",
      { display: "flex", flexDirection: "column", gap: 16 },
      panel("terminal", code("npx defeat studio")),
      h(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          background: "#111113",
          border: "1px solid #27272a",
          borderRadius: 14,
          padding: "20px 22px",
          gap: 14,
        },
        h(
          "div",
          { display: "flex", alignItems: "center", gap: 14 },
          img(icon("DefeatStudio"), { width: 56, height: 56, borderRadius: 10 }),
          h(
            "div",
            { display: "flex", flexDirection: "column", gap: 4 },
            h("div", { display: "flex", color: "#fbbf24", fontSize: 13, fontWeight: 600, letterSpacing: 1 }, "FLOW · /welcome"),
            h("div", { display: "flex", fontSize: 20, fontWeight: 600, color: "#fafafa" }, "localhost:4747"),
          ),
        ),
        h(
          "div",
          { display: "flex", alignItems: "center", gap: 10, borderTop: "1px solid #27272a", paddingTop: 14, fontSize: 14 },
          ...["/welcome", "$if", "$sendMessage", "$addRole"].flatMap((n, i) => [
            ...(i ? [h("div", { display: "flex", width: 18, height: 2, background: "#f59e0b" })] : []),
            h(
              "span",
              {
                display: "flex",
                padding: "6px 12px",
                background: i ? "#18181b" : "#451a03",
                border: `1px solid ${i ? "#3f3f46" : "#f59e0b"}`,
                borderRadius: 8,
                color: i ? "#e4e4e7" : "#fde68a",
              },
              n,
            ),
          ]),
        ),
      ),
    ),
  ),
  DefeatTopgg: page(
    "DefeatTopgg",
    "DefeatTopgg",
    "Top.gg votes, rewards and server stats for DefeatScript.",
    h(
      "div",
      { display: "flex", flexDirection: "column", gap: 16 },
      panel("events/vote.ds", code("$incrementVar[user;coins;$if[$isWeekend;200;100]]\n$sendMessage[$getGlobalVar[logs];<@$authorID> voted!]")),
      h(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          background: "#111113",
          border: "1px solid #27272a",
          borderRadius: 14,
          padding: "20px 22px",
          gap: 14,
        },
        h(
          "div",
          { display: "flex", alignItems: "center", gap: 18 },
          img(icon("DefeatTopgg"), { width: 72, height: 72, borderRadius: 12 }),
          h(
            "div",
            { display: "flex", flexDirection: "column", flexGrow: 1, gap: 4 },
            h("div", { display: "flex", color: "#ff3366", fontSize: 13, fontWeight: 600, letterSpacing: 1 }, "NEW VOTE"),
            h("div", { display: "flex", fontSize: 22, fontWeight: 600, color: "#fafafa" }, "alex voted for Defeat"),
            h("div", { display: "flex", fontSize: 16, color: "#a1a1aa" }, "top.gg · weekend, counts double"),
          ),
        ),
        h(
          "div",
          { display: "flex", flexDirection: "column", borderTop: "1px solid #27272a", paddingTop: 8 },
          ...[
            ["Reward given", "+200 coins"],
            ["Votes this month", "312"],
            ["Server count posted", "1,284"],
          ].map(([rule, value]) =>
            h(
              "div",
              { display: "flex", alignItems: "center", gap: 12, padding: "6px 0", fontSize: 15 },
              img(
                uri(
                  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#ff3366" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
                ),
                { width: 16, height: 16 },
              ),
              h("span", { color: "#e4e4e7", flexGrow: 1 }, rule as string),
              h("span", { color: "#71717a" }, value as string),
            ),
          ),
        ),
      ),
    ),
  ),
  DefeatGiveaways: page(
    "DefeatGiveaways",
    "DefeatGiveaways",
    "Giveaways with an Enter button for DefeatScript.",
    h(
      "div",
      { display: "flex", flexDirection: "column", gap: 16 },
      panel(
        "commands/giveaway.ds",
        code("$onlyIf[$hasPerms[$guildID;$authorID;ManageGuild];Staff only]\n$let[id;$startGiveaway[;1d;2;Discord Nitro;age=7d]]"),
      ),
      message(
        embed(
          "#ff1f7a",
          h("div", { color: "#f2f3f5", fontSize: 16, fontWeight: 600 }, "Discord Nitro"),
          h("div", { display: "flex" }, "Ends in a day"),
          h("div", { display: "flex" }, "Winners: 2"),
          h("div", { display: "flex", whiteSpace: "pre-wrap" }, "Hosted by ", mention("alex")),
          h("div", { display: "flex" }, "Accounts older than 7d"),
        ),
        h(
          "div",
          {
            display: "flex",
            alignItems: "center",
            gap: 8,
            alignSelf: "flex-start",
            marginTop: 4,
            padding: "0 16px",
            height: 32,
            background: "#5865f2",
            borderRadius: 8,
            color: "#fff",
            fontSize: 14,
            fontWeight: 500,
          },
          img(PARTY, { width: 18, height: 18 }),
          "148",
        ),
      ),
    ),
    64,
  ),
};

for (const [repo, node] of Object.entries(pages)) {
  if (process.argv[3] && repo !== process.argv[3]) continue;
  const svg = await satori(node as never, { width: 1280, height: 640, fonts });
  writeFileSync(`${DEFEAT}/${repo}/.github/social-preview.png`, new Resvg(svg, { fitTo: { mode: "width", value: 1280 } }).render().asPng());
  console.log(`${repo}/.github/social-preview.png`);
}
