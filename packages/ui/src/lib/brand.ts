const env = import.meta.env;
const pick = (key: string, dev: string, prod: string): string => env[key] || (env.DEV ? dev : prod);

export const URLS = {
  main: pick("VITE_MAIN_URL", "http://localhost:5173", "https://defeat.vn"),
  help: pick("VITE_HELP_URL", "http://localhost:5174", "https://help.defeat.vn"),
  docs: pick("VITE_DOCS_URL", "http://localhost:5175", "https://docs.defeat.vn"),
  io: pick("VITE_IO_URL", "http://localhost:5176", "https://io.defeat.vn"),
};

export const host = (url: string) => new URL(url).host;

export const CONTACT = {
  email: "contact@defeat.vn",
  phone: "+84 935 974 907",
  tel: "+84935974907",
  zalo: "https://zalo.me/84935974907",
  telegram: "https://t.me/vanixjnk",
  telegramHandle: "@vanixjnk",
  news: "https://t.me/bydefeat",
  github: "https://github.com/bydefeat",
} as const;
