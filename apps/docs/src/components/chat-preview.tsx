import { BrandMark } from "@defeat/ui/components/brand";
import {
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Forward,
  Rocket,
  ShoppingBag,
  Sticker as StickerIcon,
  Upload,
  X,
} from "lucide-react";
import { createContext, use, useState, type ReactNode } from "react";
import { Emoji, formatTime, inline, LINK, Markdown } from "~/components/discord-markdown";
import { asset, channelName, fake, hex, looseFiles, role, stickerName, userName, world } from "~/lib/discord";
import type { Attachment, ChatExample, DiscordComponent, DiscordEmbed, Media, Poll as PollData, Reply, T } from "~/lib/reference";

type Labels = Pick<
  typeof T,
  | "app"
  | "today"
  | "viewCode"
  | "onlyYou"
  | "dismiss"
  | "inDm"
  | "inChannel"
  | "used"
  | "cancel"
  | "submit"
  | "edited"
  | "thinking"
  | "forwarded"
  | "premium"
  | "upgrade"
  | "launched"
  | "pollFooter"
  | "selectOne"
  | "selectMany"
  | "showResults"
  | "vote"
>;

const PALETTE = [
  "[--dc-bg:#ffffff] dark:[--dc-bg:#313338]",
  "[--dc-embed:#f2f3f5] dark:[--dc-embed:#2b2d31]",
  "[--dc-border:#e1e2e4] dark:[--dc-border:#3f4147]",
  "[--dc-text:#313338] dark:[--dc-text:#dbdee1]",
  "[--dc-header:#060607] dark:[--dc-header:#f2f3f5]",
  "[--dc-muted:#5c5e66] dark:[--dc-muted:#949ba4]",
  "[--dc-link:#006ce7] dark:[--dc-link:#00a8fc]",
  "[--dc-code:#f2f3f5] dark:[--dc-code:#2b2d31]",
  "[--dc-code-border:#e3e5e8] dark:[--dc-code-border:#1e1f22]",
  "[--dc-mention-bg:rgba(88,101,242,.15)] dark:[--dc-mention-bg:rgba(88,101,242,.3)]",
  "[--dc-mention:#505cdc] dark:[--dc-mention:#c9cdfb]",
  "[--dc-secondary:#6d6f78] dark:[--dc-secondary:#4e5058]",
  "[--dc-select:#ebebed] dark:[--dc-select:#1e1f22]",
  "[--dc-tertiary:#e3e5e8] dark:[--dc-tertiary:#1e1f22]",
  "[--dc-quote:#c4c9ce] dark:[--dc-quote:#4e5058]",
  "[--dc-spoiler:#c4c9ce] dark:[--dc-spoiler:#1e1f22]",
  "[--dc-chip:rgba(6,6,7,.08)] dark:[--dc-chip:rgba(255,255,255,.06)]",
  "[--dc-input:#ebebed] dark:[--dc-input:#383a40]",
].join(" ");
const PANEL = "border border-(--dc-border) bg-(--dc-embed)";
const MAX = "max-w-[min(100%,516px)]";
const Files = createContext<Attachment[]>([]);
const IMAGE = /\.(png|jpe?g|gif|webp|avif|svg)$|^data:image\//i;

function Img({ media, spoiler, className = "" }: { media: Media; spoiler?: boolean; className?: string }) {
  const files = use(Files);
  const name = media.url.startsWith("attachment://") ? media.url.slice(13) : undefined;
  const file = name ? files.find((f) => f.name === name) : undefined;
  const img = (
    <img
      src={asset(file?.url ?? media.url)}
      alt={name ?? ""}
      width={media.width ?? file?.width}
      height={media.height ?? file?.height}
      loading="lazy"
      className={`${className} ${spoiler ? "blur-2xl transition group-hover/media:blur-none" : ""}`}
    />
  );
  if (!spoiler) return img;
  return (
    <span className="group/media relative block overflow-hidden rounded-lg">
      {img}
      <span className="absolute inset-0 m-auto h-fit w-fit rounded-full bg-black/60 px-3 py-1 text-[0.9375rem] font-semibold tracking-wide text-white group-hover/media:hidden">
        SPOILER
      </span>
    </span>
  );
}

function Gallery({ items }: { items: { media: Media; spoiler?: boolean }[] }) {
  if (items.length === 1)
    return (
      <Img
        media={items[0].media}
        spoiler={items[0].spoiler}
        className="h-auto max-h-[350px] w-auto max-w-[min(100%,550px)] rounded-lg object-contain"
      />
    );
  const cols =
    items.length === 2 || items.length === 4 ? "grid-cols-2" : items.length === 3 ? "grid-cols-[2fr_1fr] grid-rows-2" : "grid-cols-3";
  return (
    <div className={`grid w-full gap-1 overflow-hidden rounded-lg ${MAX} ${cols}`}>
      {items.map((it, i) => (
        <Img
          key={i}
          media={it.media}
          spoiler={it.spoiler}
          className={`size-full object-cover ${items.length === 3 && i === 0 ? "row-span-2" : "aspect-square"}`}
        />
      ))}
    </div>
  );
}

function FileCard({ name, url }: { name: string; url: string }) {
  return (
    <div className={`flex w-full max-w-[min(100%,432px)] items-center gap-2 rounded-lg p-2.5 ${PANEL}`}>
      <FileText strokeWidth={1.5} className="size-10 shrink-0 text-(--dc-link)" />
      <a href={asset(url)} className={`${LINK} min-w-0 flex-1 truncate`}>
        {name}
      </a>
      <Download className="size-6 shrink-0 text-(--dc-muted)" />
    </div>
  );
}

function rows(fields: NonNullable<DiscordEmbed["fields"]>, max: number) {
  const out: (typeof fields)[] = [];
  for (const f of fields) {
    const last = out.at(-1);
    if (f.inline && last?.[0].inline && last.length < max) last.push(f);
    else out.push([f]);
  }
  return out;
}

function Embed({ embed: e }: { embed: DiscordEmbed }) {
  const footer = [e.footer?.text, e.timestamp && formatTime(new Date(e.timestamp), "s")].filter(Boolean).join(" • ");
  return (
    <div
      className={`grid w-fit gap-2 rounded-[4px] border-l-4 border-(--dc-tertiary) bg-(--dc-embed) pt-2 pr-4 pb-4 pl-3 text-sm leading-[1.125rem] ${MAX}`}
      style={{ borderLeftColor: hex(e.color) }}
    >
      <div className="flex gap-4">
        <div className="grid min-w-0 flex-1 content-start gap-2">
          {e.author && (
            <div className="flex items-center gap-2 font-semibold text-(--dc-header)">
              {e.author.icon_url && <Img media={{ url: e.author.icon_url }} className="size-6 rounded-full" />}
              {e.author.url ? (
                <a href={e.author.url} className="hover:underline">
                  {e.author.name}
                </a>
              ) : (
                e.author.name
              )}
            </div>
          )}
          {e.title && (
            <div className="text-base leading-[1.375rem] font-semibold text-(--dc-header)">
              {e.url ? (
                <a href={e.url} target="_blank" rel="noreferrer" className={LINK}>
                  {inline(e.title)}
                </a>
              ) : (
                inline(e.title)
              )}
            </div>
          )}
          {e.description && <Markdown text={e.description} />}
          {rows(e.fields ?? [], e.thumbnail ? 2 : 3).map((row, i) => (
            <div key={i} className="grid gap-x-2" style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }}>
              {row.map((f, j) => (
                <div key={j} className="min-w-0">
                  <div className="mb-0.5 font-semibold text-(--dc-header)">{inline(f.name)}</div>
                  <Markdown text={f.value} />
                </div>
              ))}
            </div>
          ))}
        </div>
        {e.thumbnail && <Img media={e.thumbnail} className="h-auto max-h-20 w-20 shrink-0 self-start rounded-[4px] object-contain" />}
      </div>
      {e.image && <Img media={e.image} className="mt-2 h-auto max-h-[300px] w-auto max-w-full rounded-[4px]" />}
      {footer && (
        <div className="flex items-center gap-2 text-xs font-medium">
          {e.footer?.icon_url && <Img media={{ url: e.footer.icon_url }} className="size-5 rounded-full" />}
          {footer}
        </div>
      )}
    </div>
  );
}

const BUTTON: Record<number, string> = {
  1: "bg-[#5865f2]",
  2: "bg-(--dc-secondary)",
  3: "bg-[#248046]",
  4: "bg-[#da373c]",
  5: "bg-(--dc-secondary)",
  6: "bg-[#5865f2]",
};

function Button({ c }: { c: DiscordComponent }) {
  return (
    <span
      className={`inline-flex h-8 min-w-[60px] items-center justify-center gap-1 rounded-lg px-4 py-0.5 text-sm leading-4 font-medium whitespace-nowrap text-white ${BUTTON[c.style ?? 2]} ${c.disabled ? "cursor-not-allowed opacity-50" : ""}`}
    >
      {c.style === 6 && <ShoppingBag className="size-4" />}
      {c.emoji && <Emoji emoji={c.emoji} />}
      {c.label ?? (c.style === 6 ? "Premium" : "")}
      {c.style === 5 && <ExternalLink className="ml-1 size-4" />}
    </span>
  );
}

function Box({ children, muted, tall }: { children: ReactNode; muted?: boolean; tall?: boolean }) {
  return (
    <div
      className={`dc-box flex w-full max-w-[min(100%,400px)] justify-between gap-2 rounded-[4px] border border-(--dc-select) bg-(--dc-select) pr-2 pl-3 ${tall ? "min-h-20 py-2" : "h-10 items-center"} ${muted ? "text-(--dc-muted)" : ""}`}
    >
      {children}
    </div>
  );
}

const defaultName = ({ id, type }: { id: string; type: string }) =>
  type === "role" ? `@${role(id)?.name ?? "deleted-role"}` : type === "channel" ? `#${channelName(id)}` : `@${userName(id)}`;

function Select({ c }: { c: DiscordComponent }) {
  const picked = [...(c.options?.filter((o) => o.default) ?? []), ...(c.default_values ?? []).map((d) => ({ label: defaultName(d) }))];
  return (
    <Box muted={!picked.length}>
      <span className="flex min-w-0 items-center gap-1.5 truncate">
        {picked.length ? picked.map((o, i) => <span key={i}>{o.label}</span>) : (c.placeholder ?? "Make a selection")}
      </span>
      <ChevronDown className="size-6 shrink-0 text-(--dc-text)" />
    </Box>
  );
}

function Tick({ radio, on }: { radio?: boolean; on: boolean }) {
  return (
    <span
      className={`mt-px grid size-5 shrink-0 place-items-center border-2 ${radio ? "rounded-full" : "rounded-[4px]"} ${on ? `border-[#5865f2] ${radio ? "" : "bg-[#5865f2]"}` : "border-(--dc-muted)"}`}
    >
      {on && (radio ? <span className="size-2.5 rounded-full bg-[#5865f2]" /> : <Check strokeWidth={3} className="size-3.5 text-white" />)}
    </span>
  );
}

function Component({ c }: { c: DiscordComponent }): ReactNode {
  const kids = c.components?.map((x, i) => <Component key={i} c={x} />);
  switch (c.type) {
    case 1:
      return <div className="flex flex-wrap gap-2">{kids}</div>;
    case 2:
      return <Button c={c} />;
    case 3:
    case 5:
    case 6:
    case 7:
    case 8:
      return <Select c={c} />;
    case 4:
      return (
        <div className="grid gap-2">
          {c.label && <div className="text-xs font-bold text-(--dc-header) uppercase">{c.label}</div>}
          <Box muted={!c.value} tall={c.style === 2}>
            {c.value ?? c.placeholder}
          </Box>
        </div>
      );
    case 9:
      return (
        <div className="flex gap-3">
          <div className="grid min-w-0 flex-1 content-start gap-2">{kids}</div>
          {c.accessory && (
            <div className="shrink-0">
              <Component c={c.accessory} />
            </div>
          )}
        </div>
      );
    case 10:
      return <Markdown text={c.content ?? ""} />;
    case 11:
      return c.media && <Img media={c.media} spoiler={c.spoiler} className="size-[85px] rounded-lg object-cover" />;
    case 12:
      return <Gallery items={c.items ?? []} />;
    case 13:
      return c.file && <FileCard name={c.file.url.replace("attachment://", "")} url={c.file.url} />;
    case 21:
    case 22:
      return (
        <div className="grid gap-2">
          {c.options?.map((o, i) => (
            <div key={i} className="flex items-start gap-2">
              <Tick radio={c.type === 21} on={!!o.default} />
              <div className="min-w-0">
                <div className="text-(--dc-header)">{o.label}</div>
                {o.description && <div className="text-sm text-(--dc-muted)">{o.description}</div>}
              </div>
            </div>
          ))}
        </div>
      );
    case 23:
      return <Tick on={!!c.default} />;
    case 14:
      return <div className={c.spacing === 2 ? "py-1" : ""}>{c.divider !== false && <hr className="border-(--dc-border)" />}</div>;
    case 17:
      return (
        <div
          className={`grid w-full gap-2 rounded-lg p-4 ${PANEL} ${MAX} ${hex(c.accent_color) ? "border-l-4" : ""}`}
          style={{ borderLeftColor: hex(c.accent_color) }}
        >
          <div className={`grid gap-2 ${c.spoiler ? "blur-md" : ""}`}>{kids}</div>
        </div>
      );
    case 18:
      if (c.component?.type === 23)
        return (
          <div className="flex items-start gap-2">
            <Component c={c.component} />
            <div>
              <div className="font-semibold text-(--dc-header)">{c.label}</div>
              {c.description && <div className="text-sm text-(--dc-muted)">{c.description}</div>}
            </div>
          </div>
        );
      return (
        <div className="grid gap-2">
          <div>
            <div className="font-semibold text-(--dc-header)">
              {c.label}
              {c.component?.required && <span className="text-[#f23f43]"> *</span>}
            </div>
            {c.description && <div className="text-sm text-(--dc-muted)">{c.description}</div>}
          </div>
          {c.component && <Component c={c.component} />}
        </div>
      );
    case 19:
      return (
        <div className="flex h-24 w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-(--dc-border) bg-(--dc-select) text-sm text-(--dc-muted)">
          <Upload className="size-6" />
          <span>
            Drag and drop or <span className={LINK}>browse</span>
          </span>
        </div>
      );
    default:
      return kids;
  }
}

function Sticker({ id }: { id: string }) {
  const [broken, setBroken] = useState(fake(id));
  const name = stickerName(id);
  if (broken)
    return (
      <div className="grid size-40 place-content-center justify-items-center gap-2 rounded-lg bg-(--dc-embed) p-2 text-center text-sm text-(--dc-muted)">
        <StickerIcon strokeWidth={1.5} className="size-10" />
        {name}
      </div>
    );
  return (
    <img
      src={`https://media.discordapp.net/stickers/${id}.png?size=160`}
      alt={name}
      width={160}
      height={160}
      loading="lazy"
      onError={() => setBroken(true)}
      className="size-40 object-contain"
    />
  );
}

function Poll({ poll, labels }: { poll: PollData; labels: Labels }) {
  return (
    <div className={`grid w-full max-w-[min(100%,440px)] gap-3 rounded-lg p-4 ${PANEL}`}>
      <div>
        <div className="text-[1.0625rem] leading-[1.375rem] font-semibold text-(--dc-header)">{poll.question.text}</div>
        <div className="text-sm text-(--dc-muted)">{poll.allow_multiselect ? labels.selectMany : labels.selectOne}</div>
      </div>
      <div className="grid gap-2">
        {poll.answers.map((a, i) => (
          <div key={i} className="flex min-h-12 items-center gap-2 rounded-lg border border-(--dc-border) bg-(--dc-bg) px-3 py-2">
            {a.poll_media.emoji && (
              <span className="text-xl leading-none [&_img]:size-6">
                <Emoji emoji={a.poll_media.emoji} />
              </span>
            )}
            <span className="min-w-0 flex-1 font-medium text-(--dc-header)">{a.poll_media.text}</span>
            <Tick radio={!poll.allow_multiselect} on={false} />
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4 text-sm">
        <span className="flex-1 text-(--dc-muted)">{labels.pollFooter(poll.duration ?? 24)}</span>
        <span className="font-medium text-(--dc-header)">{labels.showResults}</span>
        <span className="grid h-8 place-items-center rounded-lg bg-[#5865f2] px-4 font-medium text-white opacity-50">{labels.vote}</span>
      </div>
    </div>
  );
}

function Forwarded({ reply, labels }: { reply: Reply; labels: Labels }) {
  const origin = reply.channel ?? world.channels[0]?.name ?? "general";
  return (
    <div className="grid gap-1 border-l-4 border-(--dc-quote) pl-3">
      <div className="flex items-center gap-1 text-sm text-(--dc-muted) italic">
        <Forward className="size-4" />
        {labels.forwarded}
      </div>
      <Body reply={{ ...reply, channel: undefined }} labels={labels} />
      <div className="text-xs text-(--dc-muted)">
        {/^dm$/i.test(origin) ? labels.inDm : `#${channelName(origin)}`} • {labels.today}
      </div>
    </div>
  );
}

function Body({ reply: r, labels }: { reply: Reply; labels: Labels }) {
  const loose = looseFiles(r);
  const images = loose.filter((f) => IMAGE.test(f.name) || IMAGE.test(f.url));
  return (
    <Files value={r.files ?? []}>
      <div className="grid min-w-0 justify-items-start gap-1 py-0.5">
        {r.channel && (
          <div className="text-xs text-(--dc-muted)">
            {/^dm$/i.test(r.channel) ? labels.inDm : `${labels.inChannel} #${channelName(r.channel)}`}
          </div>
        )}
        {r.deferred && (
          <div className="flex items-end gap-1 text-(--dc-muted)">
            {labels.thinking(world.bot.name)}
            <span className="mb-1.5 flex gap-[3px]">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1 animate-pulse rounded-full bg-current" style={{ animationDelay: `${i * 0.2}s` }} />
              ))}
            </span>
          </div>
        )}
        {r.content && (
          <Markdown
            text={r.content}
            after={r.edited ? <span className="text-[0.625rem] leading-none text-(--dc-muted)">{labels.edited}</span> : undefined}
          />
        )}
        {r.edited && !r.content && <div className="text-[0.625rem] leading-none text-(--dc-muted)">{labels.edited}</div>}
        {r.forwarded && <Forwarded reply={r.forwarded} labels={labels} />}
        {r.premiumRequired && (
          <>
            <Markdown text={labels.premium} />
            <Button c={{ type: 2, style: 6, label: labels.upgrade }} />
          </>
        )}
        {images.length > 0 && <Gallery items={images.map((media) => ({ media }))} />}
        {loose
          .filter((f) => !images.includes(f))
          .map((f) => (
            <FileCard key={f.name} name={f.name} url={f.url} />
          ))}
        {r.sticker_ids?.map((id) => (
          <Sticker key={id} id={id} />
        ))}
        {r.embeds?.map((e, i) => (
          <Embed key={i} embed={e} />
        ))}
        {r.poll && <Poll poll={r.poll} labels={labels} />}
        {r.components?.length ? (
          <div className="grid w-full gap-2">
            {r.components.map((c, i) => (
              <Component key={i} c={c} />
            ))}
          </div>
        ) : null}
        {r.reactions?.length ? (
          <div className="flex flex-wrap gap-1">
            {r.reactions.map((e, i) => (
              <span
                key={i}
                className="flex items-center gap-1.5 rounded-lg border border-transparent bg-(--dc-embed) px-1.5 py-0.5 [&_img]:size-4"
              >
                {inline(e)}
                <span className="text-sm font-semibold text-(--dc-muted) tabular-nums">1</span>
              </span>
            ))}
          </div>
        ) : null}
        {(r.flags ?? 0) & 64 || r.premiumRequired ? (
          <div className="flex items-center gap-1 text-xs text-(--dc-muted)">
            <Eye className="size-4" />
            <span>
              {labels.onlyYou} • <span className={LINK}>{labels.dismiss}</span>
            </span>
          </div>
        ) : null}
      </div>
    </Files>
  );
}

function Header({ name, app, time }: { name: string; app?: string; time: string }) {
  return (
    <div className="flex h-[1.375rem] items-center">
      <span className="font-medium text-(--dc-header)">{name}</span>
      {app && (
        <span className="ml-1 h-[0.9375rem] rounded-[3px] bg-[#5865f2] px-[0.275rem] text-[0.625rem] leading-[0.9375rem] font-semibold text-white">
          {app}
        </span>
      )}
      <span className="ml-1 text-xs font-medium text-(--dc-muted)">{time}</span>
    </div>
  );
}

const USER_AVATAR = "https://cdn.discordapp.com/embed/avatars/0.png";

function BotAvatar({ className }: { className: string }) {
  return (
    <div className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-black text-white ${className}`}>
      <BrandMark className="h-[40%] w-auto" />
    </div>
  );
}

function WebhookAvatar({ url }: { url: string | null }) {
  const [broken, setBroken] = useState(!url || fake(url));
  return (
    <img
      src={broken || !url ? USER_AVATAR : asset(url)}
      alt=""
      onError={() => setBroken(true)}
      className="absolute top-0.5 left-4 size-10 rounded-full object-cover"
    />
  );
}

function Autocomplete({ choices, input }: { choices: NonNullable<Reply["choices"]>; input: string }) {
  const [command, ...rest] = input.split(" ");
  const options = [...rest.join(" ").matchAll(/(\w+):\s*((?:(?!\s\w+:).)*)/g)];
  return (
    <div className="grid gap-2 px-4">
      <div className="grid gap-0.5 rounded-lg border border-(--dc-border) bg-(--dc-embed) p-2 shadow-lg">
        {options.at(-1) && <div className="px-2 pb-1 text-xs font-bold text-(--dc-muted) uppercase">{options.at(-1)?.[1]}</div>}
        {choices.map((c, i) => (
          <div key={i} className={`truncate rounded-[4px] px-2 py-1.5 text-(--dc-header) ${i === 0 ? "bg-(--dc-chip)" : ""}`}>
            {c.name}
          </div>
        ))}
      </div>
      <div className="flex min-h-11 flex-wrap items-center gap-2 rounded-lg bg-(--dc-input) px-4 py-2">
        <span className="font-medium text-(--dc-header)">{command}</span>
        {options.map(([, name, value], i) => (
          <span key={i} className="flex overflow-hidden rounded-[4px] text-sm">
            <span className="bg-(--dc-chip) px-1.5 py-0.5 text-(--dc-muted)">{name}</span>
            <span className="bg-(--dc-bg) px-1.5 py-0.5 text-(--dc-header)">{value}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Modal({ modal, labels }: { modal: NonNullable<Reply["modal"]>; labels: Labels }) {
  return (
    <div className="flex justify-center bg-black/70 px-4 py-8 last:-mb-4">
      <div className="w-full max-w-[440px] overflow-hidden rounded-lg bg-(--dc-bg) shadow-xl [&_.dc-box]:max-w-none [&_.dc-box]:rounded-lg">
        <div className="flex items-center gap-2 p-4">
          <BotAvatar className="size-6" />
          <span className="min-w-0 flex-1 truncate text-xl leading-6 font-semibold text-(--dc-header)">{modal.title}</span>
          <X className="size-6 shrink-0 text-(--dc-muted)" />
        </div>
        <div className="grid gap-4 px-4 pb-6">
          {modal.components.map((c, i) => (
            <Component key={i} c={c} />
          ))}
        </div>
        <div className="flex justify-end gap-2 bg-(--dc-embed) p-4 text-sm font-medium">
          <span className="grid h-[38px] place-items-center px-4 text-(--dc-header)">{labels.cancel}</span>
          <span className="grid h-[38px] min-w-24 place-items-center rounded-lg bg-[#5865f2] px-4 text-white">{labels.submit}</span>
        </div>
      </div>
    </div>
  );
}

function Action({ author, children }: { author: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-1 pr-4 pl-[72px] text-sm text-(--dc-muted)">
      <img src={USER_AVATAR} alt="" className="mr-0.5 size-4 rounded-full" />
      <span className="font-medium text-(--dc-header)">{author}</span>
      {children}
    </div>
  );
}

export function ChatPreview({ example, labels, code }: { example: ChatExample; labels: Labels; code: ReactNode }) {
  const [open, setOpen] = useState(false);
  const author = world.author.displayName ?? world.author.name;
  const replies = example.reply ?? [{ content: example.output }];
  const kind = (r: Reply) =>
    r.modal
      ? "modal"
      : r.choices
        ? "choices"
        : r.activity
          ? "activity"
          : r.webhook
            ? `webhook ${r.webhook.name} ${r.webhook.avatar}`
            : "bot";
  const segments: Reply[][] = [];
  for (const r of replies) {
    const last = segments.at(-1);
    if (last && kind(last[0]) === kind(r) && !["modal", "choices", "activity"].includes(kind(r))) last.push(r);
    else segments.push([r]);
  }
  const first = segments[0]?.[0] ?? {};
  const action = /^\((.*)\)$/.exec(example.input)?.[1];
  const command = !action && example.input.startsWith("/") ? example.input.split(" ")[0] : undefined;
  const used = command && (
    <>
      {labels.used}
      <span className={LINK}>{command}</span>
    </>
  );
  return (
    <div className="not-prose my-6 overflow-hidden rounded-lg border">
      <div className={`${PALETTE} grid gap-[17px] bg-(--dc-bg) py-4 text-base leading-[1.375rem] text-(--dc-text)`}>
        {action ? (
          <Action author={author}>{action}</Action>
        ) : command ? (
          (first.modal || first.activity) && <Action author={author}>{used}</Action>
        ) : first.choices ? null : (
          <div className="relative min-h-11 pr-4 pl-[72px]">
            <img src={USER_AVATAR} alt="" className="absolute top-0.5 left-4 size-10 rounded-full" />
            <Header name={author} time={labels.today} />
            <Markdown text={example.input} />
          </div>
        )}
        {segments.map((group, i) => {
          const { modal, choices, activity, webhook } = group[0];
          if (modal) return <Modal key={i} modal={modal} labels={labels} />;
          if (choices) return <Autocomplete key={i} choices={choices} input={example.input} />;
          if (activity)
            return (
              <div key={i} className="flex items-center gap-1 pr-4 pl-[72px] text-sm text-(--dc-muted)">
                <Rocket className="mr-0.5 size-4" />
                {labels.launched(world.bot.name)}
              </div>
            );
          const spine = i === 0 && command && !webhook;
          return (
            <div key={i} className="relative min-h-11 pr-4 pl-[72px]">
              {spine && (
                <div className="relative mb-1 flex h-[1.375rem] items-center gap-1 text-sm text-(--dc-muted) before:absolute before:top-[0.6875rem] before:right-full before:mr-1 before:h-3.5 before:w-[33px] before:rounded-tl-md before:border-t-2 before:border-l-2 before:border-(--dc-quote)">
                  <img src={USER_AVATAR} alt="" className="mr-0.5 size-4 rounded-full" />
                  <span className="font-medium text-(--dc-header)">{author}</span>
                  {used}
                </div>
              )}
              {webhook ? (
                <WebhookAvatar url={webhook.avatar} />
              ) : (
                <BotAvatar className={`absolute left-4 size-10 ${spine ? "top-7" : "top-0.5"}`} />
              )}
              <Header name={webhook?.name ?? world.bot.name} app={labels.app} time={labels.today} />
              {group.map((r, j) => (
                <Body key={j} reply={r} labels={labels} />
              ))}
            </div>
          );
        })}
      </div>
      <div
        className={`relative border-t [&_figure]:my-0 [&_figure]:rounded-none [&_figure]:border-0 ${open ? "" : "max-h-28 overflow-hidden"}`}
      >
        {code}
        {!open && (
          <div className="absolute inset-0 flex items-center justify-center bg-linear-to-b from-fd-card/40 to-fd-card">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-lg border bg-fd-background px-3 py-1.5 text-xs font-medium shadow-sm hover:bg-fd-accent"
            >
              {labels.viewCode}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
