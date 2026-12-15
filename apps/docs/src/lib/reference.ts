import type { Lang } from "~/lib/i18n";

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
};
export type FnGroup = { module: string; title: string; fns: [name: string, summary: string][] };
export type Event = { name: string; description?: string; summary: string; dispatch?: string; intents: string[] };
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
  vi: {
    usage: "Cách dùng",
    args: "Tham số",
    returns: "Trả về",
    example: "Ví dụ",
    name: "Tên",
    description: "Mô tả",
    type: "Kiểu",
    required: "Bắt buộc",
    rest: "Lặp lại",
    yes: "Có",
    no: "Không",
    oneOf: "Một trong",
    noArgs: "Hàm này không nhận tham số.",
    requiresBrackets: "Bắt buộc ngoặc",
    bracketsOptional: "Ngoặc tuỳ chọn",
    copy: "Sao chép",
    copied: "Đã sao chép",
    optionalBrackets: "Dấu ngoặc là tuỳ chọn: viết không có `[...]` để dùng giá trị mặc định của mọi tham số.",
    module: "Module",
    package: "Gói",
    source: "Mã nguồn",
    function: "Hàm",
    functions: "Hàm",
    events: "Event",
    enums: "Enum",
    functionsIntro:
      "Mọi hàm của gói, theo module. Mỗi hàm có trang riêng với cú pháp, tham số, giá trị trả về và ví dụ. Tìm nhanh bằng ⌘K.",
    count: (n: number) => `${n} hàm`,
    unsafe:
      "Hàm chạm vào máy chủ chạy bot (tệp, tiến trình, mã JavaScript). Chỉ dùng được khi client bật `allowUnsafe`, và luôn bị từ chối dưới `sandbox`.",
    admin: "Hàm tác động lên toàn bộ bot (hồ sơ, trạng thái, lệnh toàn cục). Bị từ chối khi bật `sandbox`.",
    event: "Event",
    dispatch: "Dispatch của Discord",
    intents: "Intent",
    noIntents: "Không cần intent nào.",
    byDefeat: "do DefeatScript tạo",
    eventUsage: "Đặt tên event vào `type` của một lệnh:",
    eventsIntro: "Đặt tên event vào `type` của một lệnh để chạy code khi event xảy ra. Client tự xin Discord những intent mà các lệnh cần.",
    intentsAuto: "Client tự xin các intent này khi có lệnh dùng event.",
    values: "Giá trị",
    usedBy: "Dùng bởi",
    enumsIntro:
      "Một tham số kiểu enum chỉ nhận các giá trị trong danh sách của nó. Giá trị sai bị báo lỗi khi bot khởi động, không phải lúc chạy.",
    enumCount: (n: number) => `${n} giá trị`,
    kinds: {
      string: "văn bản",
      number: "số",
      boolean: "boolean",
      bigint: "số nguyên lớn",
      json: "JSON",
      any: "bất kỳ",
      enum: "enum",
      time: "thời lượng",
      color: "màu",
      source: "mã nguồn",
      lazy: "mã (chạy sau)",
      lazyExpr: "điều kiện",
      condition: "điều kiện",
    } as Record<string, string>,
  },
  en: {
    usage: "Usage",
    args: "Arguments",
    returns: "Output",
    example: "Example",
    name: "Name",
    description: "Description",
    type: "Type",
    required: "Required",
    rest: "Rest",
    yes: "Yes",
    no: "No",
    oneOf: "One of",
    noArgs: "This function takes no arguments.",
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
    byDefeat: "made by DefeatScript",
    eventUsage: "Put the event name in a command's `type`:",
    eventsIntro:
      "Put an event name in a command's `type` to run code when it happens. The client asks Discord for the intents its commands need.",
    intentsAuto: "The client requests these intents when a command uses the event.",
    values: "Values",
    usedBy: "Used by",
    enumsIntro: "An enum argument only takes the values in its list. A wrong value is an error when the bot starts, not while it runs.",
    enumCount: (n: number) => `${n} values`,
    kinds: {
      string: "text",
      number: "number",
      boolean: "boolean",
      bigint: "big integer",
      json: "JSON",
      any: "any",
      enum: "enum",
      time: "duration",
      color: "colour",
      source: "source code",
      lazy: "code (run later)",
      lazyExpr: "condition",
      condition: "condition",
    } as Record<string, string>,
  },
} satisfies Record<Lang, unknown>;
