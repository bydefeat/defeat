import { CONTACT, URLS } from "@defeat/ui/lib/brand";

export const site = {
  name: "DefeatScript Docs",
  url: URLS.docs,
};

export const SITES: { text: string; url: string }[] = [
    { text: "Home", url: URLS.main },
    { text: "Help", url: URLS.help },
    { text: "Infrastructure", url: URLS.io },
];

export const contact = { ...CONTACT, github: "https://github.com/bydefeat" };
export const urls = URLS;
