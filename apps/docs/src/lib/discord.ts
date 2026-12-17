import data from "../../reference/world.json";
import { T, type DiscordComponent, type Emoji, type Reply } from "~/lib/reference";

type User = { id: string; name: string; displayName?: string | null };
type World = {
  guild: { id: string; name: string; icon?: string };
  bot: User;
  author: User;
  users: User[];
  roles: { id: string; name: string; color: number | string }[];
  channels: { id: string; name: string; type: number }[];
  emojis: { id: string; name: string; animated: boolean }[];
  stickers?: { id: string; name: string }[];
};

export const world: World = data;
const assets = import.meta.glob<string>("../../reference/examples/**/*", { eager: true, query: "?url", import: "default" });
export const asset = (url: string) => assets[url.replace(/^\/?examples\//, "../../reference/examples/")] ?? url;
export const userName = (id: string) => {
  const u = [world.author, world.bot, ...world.users].find((u) => u.id === id);
  return u ? (u.displayName ?? u.name) : "unknown-user";
};
export const role = (id: string) => world.roles.find((r) => r.id === id);
export const channelName = (id: string) => world.channels.find((c) => c.id === id)?.name ?? (/^\d+$/.test(id) ? "unknown" : id);
export const stickerName = (id: string) => world.stickers?.find((s) => s.id === id)?.name ?? "Sticker";
export const fake = (s: string) => /0{6}/.test(s);
export const hex = (n?: number | string | null) => (typeof n === "string" ? n : n ? `#${n.toString(16).padStart(6, "0")}` : undefined);

export const looseFiles = (r: Reply) => {
  const used = JSON.stringify([r.embeds, r.components]);
  return (r.files ?? []).filter((f) => !used.includes(`attachment://${f.name}`));
};

const plain = (s = "") =>
  s
    .replace(/<@!?(\d+)>/g, (_, id) => `@${userName(id)}`)
    .replace(/<@&(\d+)>/g, (_, id) => `@${role(id)?.name ?? "deleted-role"}`)
    .replace(/<#(\d+)>/g, (_, id) => `#${channelName(id)}`)
    .replace(/<\/([^:>]+):\d+>/g, "/$1")
    .replace(/<a?(:\w+:)\d+>/g, "$1")
    .replace(/<t:(-?\d+)(?::\w)?>/g, (_, t) => new Date(Number(t) * 1000).toISOString());

const emojiText = (e?: Emoji) => (e ? (e.id ? `:${e.name}:` : (e.name ?? "")) : "");

function componentText(c: DiscordComponent): string[] {
  const kids = [...(c.components ?? []), ...(c.component ? [c.component] : []), ...(c.accessory ? [c.accessory] : [])].flatMap(
    componentText,
  );
  switch (c.type) {
    case 1:
      return [kids.join(" ")];
    case 2:
      return [`[${[emojiText(c.emoji), c.label].filter(Boolean).join(" ")}]`];
    case 3:
    case 5:
    case 6:
    case 7:
    case 8:
      return [`[${c.options?.find((o) => o.default)?.label ?? c.placeholder ?? "Select"} ▾]`];
    case 4:
      return [`${c.label ?? ""} [${c.value ?? c.placeholder ?? ""}]`];
    case 10:
      return [plain(c.content)];
    case 11:
      return ["[image]"];
    case 12:
      return [(c.items ?? []).map(() => "[image]").join(" ")];
    case 13:
      return [`[file: ${c.file?.url.replace("attachment://", "")}]`];
    case 14:
      return ["---"];
    case 18:
      return [[c.label, ...kids].filter(Boolean).join(": ")];
    case 19:
      return ["[upload files]"];
    case 21:
    case 22:
      return [
        (c.options ?? []).map((o) => `${c.type === 21 ? (o.default ? "(•)" : "( )") : o.default ? "[x]" : "[ ]"} ${o.label}`).join(" "),
      ];
    case 23:
      return [c.default ? "[x]" : "[ ]"];
    default:
      return kids;
  }
}

export const replyText = (r: Reply): string =>
  [
    r.webhook && `[Webhook: ${r.webhook.name}]`,
    r.channel && `(in ${/^dm$/i.test(r.channel) ? "DM" : `#${channelName(r.channel)}`})`,
    r.deferred && `${world.bot.name} is thinking...`,
    r.content && `${plain(r.content)}${r.edited ? " (edited)" : ""}`,
    r.activity && T.launched(world.bot.name),
    r.premiumRequired && `${T.premium}\n[${T.upgrade}]`,
    r.choices && `Autocomplete: ${r.choices.map((c) => c.name).join(", ")}`,
    r.forwarded &&
      `[Forwarded from #${r.forwarded.channel ?? world.channels[0]?.name}]\n${replyText({ ...r.forwarded, channel: undefined })
        .split("\n")
        .map((l) => `> ${l}`)
        .join("\n")}`,
    r.modal && `[Modal: ${r.modal.title}]`,
    ...(r.modal?.components ?? []).flatMap(componentText),
    ...looseFiles(r).map((f) => `[file: ${f.name}]`),
    ...(r.embeds ?? []).flatMap((e) => [
      e.author?.name,
      e.title && `**${plain(e.title)}**`,
      plain(e.description),
      ...(e.fields ?? []).map((f) => `${plain(f.name)}: ${plain(f.value)}`),
      e.footer?.text,
    ]),
    ...(r.sticker_ids ?? []).map((id) => `[sticker: ${stickerName(id)}]`),
    r.poll && `Poll: ${r.poll.question.text ?? ""}`,
    ...(r.poll?.answers ?? []).map((a) => `- ${[emojiText(a.poll_media.emoji), a.poll_media.text].filter(Boolean).join(" ")}`),
    r.poll && T.pollFooter(r.poll.duration ?? 24),
    ...(r.components ?? []).flatMap(componentText),
    r.reactions?.length && `Reactions: ${r.reactions.map(plain).join(" ")}`,
    ((r.flags ?? 0) & 64 || r.premiumRequired) && "(only visible to you)",
  ]
    .filter(Boolean)
    .join("\n");
