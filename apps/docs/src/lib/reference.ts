export type Arg = {
  name: string;
  description?: string;
  kind: string;
  enum?: string;
  values?: string[];
  optional: boolean;
  rest: boolean;
};
export type Fn = {
  name: string;
  module: string;
  moduleTitle?: string;
  tier?: string;
  source: string;
  description?: string;
  summary: string;
  usage: string;
  optionalBrackets: boolean;
  args: Arg[];
  returns?: string;
  example?: string;
  output?: string;
  guide?: GuideBlock[];
};
export type Media = { url: string; width?: number; height?: number };
export type Emoji = { id?: string | null; name?: string | null; animated?: boolean };
export type DiscordEmbed = {
  title?: string;
  description?: string;
  url?: string;
  color?: number;
  timestamp?: string;
  author?: { name: string; url?: string; icon_url?: string };
  footer?: { text: string; icon_url?: string };
  fields?: { name: string; value: string; inline?: boolean }[];
  image?: Media;
  thumbnail?: Media;
};
export type DiscordComponent = {
  type: number;
  components?: DiscordComponent[];
  component?: DiscordComponent;
  accessory?: DiscordComponent;
  style?: number;
  label?: string;
  description?: string;
  emoji?: Emoji;
  url?: string;
  disabled?: boolean;
  placeholder?: string;
  value?: string;
  required?: boolean;
  default?: boolean;
  default_values?: { id: string; type: string }[];
  options?: { label: string; value?: string; description?: string; default?: boolean; emoji?: Emoji }[];
  content?: string;
  media?: Media;
  file?: Media;
  items?: { media: Media; description?: string; spoiler?: boolean }[];
  spoiler?: boolean;
  divider?: boolean;
  spacing?: number;
  accent_color?: number | null;
};
export type Attachment = Media & { name: string };
export type Reply = {
  content?: string;
  embeds?: DiscordEmbed[];
  components?: DiscordComponent[];
  flags?: number;
  files?: Attachment[];
  channel?: string;
  reactions?: string[];
  edited?: boolean;
  deferred?: boolean;
  modal?: { title: string; custom_id?: string; components: DiscordComponent[] };
  webhook?: { name: string; avatar: string | null };
  sticker_ids?: string[];
  forwarded?: Reply;
  premiumRequired?: boolean;
  activity?: boolean;
  poll?: Poll;
  choices?: { name: string; value: string | number }[];
};
export type Poll = {
  question: { text?: string };
  answers: { poll_media: { text?: string; emoji?: Emoji } }[];
  duration?: number;
  allow_multiselect?: boolean;
};
export type ChatExample = { input: string; code: string; output?: string; reply?: Reply[] };
export type GuideBlock = string | ChatExample;
export type FnGroup = { module: string; title: string; fns: [name: string, summary: string][] };
export type Event = { name: string; description?: string; summary: string; dispatch?: string; intents: string[]; guide?: GuideBlock[] };
export type Enum = { name: string; values: string[]; usedBy: string[] };

const CHUNKS = import.meta.glob("../generated/ref/**/*.json", { import: "default" }) as Record<string, () => Promise<unknown>>;
type Tracked<T> = Promise<T> & { status?: "fulfilled"; value?: T };
const cache = new Map<string, Tracked<unknown>>();

export function settled<T>(cache: Map<string, Tracked<unknown>>, key: string, load: () => Promise<T>): Promise<T> {
  let p = cache.get(key) as Tracked<T> | undefined;
  if (!p) {
    const next: Tracked<T> = load();
    void next.then((value) => Object.assign(next, { status: "fulfilled", value }));
    cache.set(key, next);
    p = next;
  }
  return p;
}

export const chunk = <T>(path: string) =>
  settled(cache, path, () => (CHUNKS[`../generated/ref/${path}.json`]?.() ?? Promise.resolve(undefined)) as Promise<T | undefined>);

export const T = {
  usage: "Usage",
  args: "Arguments",
  returns: "Output",
  example: "Example",
  guide: "Guide",
  viewCode: "View code",
  onlyYou: "Only you can see this",
  dismiss: "Dismiss message",
  inDm: "in DM",
  inChannel: "in",
  used: "used",
  cancel: "Cancel",
  submit: "Submit",
  edited: "(edited)",
  thinking: (name: string) => `${name} is thinking`,
  app: "APP",
  forwarded: "Forwarded",
  premium: "This feature requires a premium subscription",
  upgrade: "Upgrade",
  launched: (name: string) => `${name} launched an Activity`,
  pollFooter: (hours: number) => `0 votes • ${hours < 24 ? `${hours}h` : `${Math.floor(hours / 24)}d`} left`,
  selectOne: "Select one answer",
  selectMany: "Select one or more answers",
  showResults: "Show results",
  vote: "Vote",
  today: "Today at 2:15 PM",
  name: "Name",
  description: "Description",
  type: "Type",
  required: "Required",
  optional: "Optional",
  rest: "Rest",
  yes: "Yes",
  no: "No",
  oneOf: "One of",
  noArgs: "This function takes no arguments.",
  argument: "argument",
  requiresBrackets: "Requires brackets",
  bracketsOptional: "Brackets optional",
  copy: "Copy",
  copied: "Copied",
  optionalBrackets: "The brackets are optional: write it without `[...]` to use every argument's default.",
  module: "Module",
  package: "Package",
  source: "Source",
  function: "Function",
  functions: "Functions",
  events: "Events",
  enums: "Enums",
  functionsIntro:
    "Every function of the package, by module. Each has its own page with usage, arguments, output and an example. Press ⌘K to find one quickly.",
  count: (n: number) => `${n} functions`,
  unsafe:
    "Touches the machine the bot runs on (files, processes, JavaScript). Only allowed when the client sets `allowUnsafe`, and always refused under `sandbox`.",
  admin: "Acts on the whole bot (profile, status, global commands). Refused under `sandbox`.",
  event: "Event",
  dispatch: "Discord dispatch",
  intents: "Intents",
  noIntents: "Needs no intent.",
  byDefeat: (pkg: string) => `made by ${pkg}`,
  eventUsage: "Put the event name in a command's `type`:",
  eventsIntro:
    "Put an event name in a command's `type` to run code when it happens. The client asks Discord for the intents its commands need.",
  intentsAuto: "The client requests these intents when a command uses the event.",
  values: "Values",
  usedBy: "Used by",
  enumsIntro: "An enum argument only takes the values in its list. A wrong value is an error when the bot starts, not while it runs.",
  enumCount: (n: number) => `${n} values`,
};
