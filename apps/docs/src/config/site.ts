import { CONTACT, URLS } from "@defeat/ui/lib/brand";
import type { Lang } from "~/lib/i18n";

export const site = {
  name: "DefeatScript Docs",
  url: URLS.docs,
};

export const SITES: Record<Lang, { text: string; url: string }[]> = {
  vi: [
    { text: "Trang chủ", url: URLS.main },
    { text: "Trợ giúp", url: URLS.help },
    { text: "Hạ tầng", url: URLS.io },
  ],
  en: [
    { text: "Home", url: URLS.main },
    { text: "Help", url: URLS.help },
    { text: "Infrastructure", url: URLS.io },
  ],
};

export const contact = { ...CONTACT, github: "https://github.com/bydefeat" };
export const urls = URLS;
