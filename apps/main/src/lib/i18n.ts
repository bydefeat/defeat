import { BD, CN, GB, JP, KH, KR, LA, MM, TH, VN } from "country-flag-icons/react/3x2";
import i18n from "i18next";
import { useEffect } from "react";
import { initReactI18next, useTranslation } from "react-i18next";
import bn from "~/locales/bn.json";
import en from "~/locales/en.json";
import ja from "~/locales/ja.json";
import km from "~/locales/km.json";
import ko from "~/locales/ko.json";
import lo from "~/locales/lo.json";
import my from "~/locales/my.json";
import th from "~/locales/th.json";
import vi from "~/locales/vi.json";
import zh from "~/locales/zh.json";

export type Messages = typeof vi;

type SameShape<T> = [T] extends [Messages] ? ([Messages] extends [T] ? unknown : never) : never;
const checked = <T>(messages: T & SameShape<T>) => ({ translation: messages });

export const resources = {
  vi: checked(vi),
  en: checked(en),
  zh: checked(zh),
  th: checked(th),
  ko: checked(ko),
  ja: checked(ja),
  km: checked(km),
  lo: checked(lo),
  my: checked(my),
  bn: checked(bn),
};

export type Locale = keyof typeof resources;

export const DEFAULT_LOCALE: Locale = "vi";

export const LOCALES = [
  { code: "vi", name: "Tiếng Việt", flag: VN },
  { code: "en", name: "English", flag: GB },
  { code: "zh", name: "中文", flag: CN },
  { code: "th", name: "ไทย", flag: TH },
  { code: "ko", name: "한국어", flag: KR },
  { code: "ja", name: "日本語", flag: JP },
  { code: "km", name: "ខ្មែរ", flag: KH },
  { code: "lo", name: "ລາວ", flag: LA },
  { code: "my", name: "မြန်မာ", flag: MM },
  { code: "bn", name: "বাংলা", flag: BD },
] as const satisfies readonly { code: Locale; name: string; flag: unknown }[];

const STORAGE_KEY = "locale";
const isLocale = (v: unknown): v is Locale => typeof v === "string" && v in resources;

i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LOCALE,
  fallbackLng: DEFAULT_LOCALE,
  supportedLngs: Object.keys(resources),
  interpolation: { escapeValue: false },
  returnNull: false,
});

const persist = (lng: string) => {
  document.documentElement.lang = lng;
  localStorage.setItem(STORAGE_KEY, lng);
};

export function useRestoreLocale() {
  useEffect(() => {
    i18n.on("languageChanged", persist);
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLocale(saved) && saved !== i18n.language) i18n.changeLanguage(saved);
    return () => i18n.off("languageChanged", persist);
  }, []);
}

export function useLocale() {
  const { i18n: instance } = useTranslation();
  const locale = (isLocale(instance.resolvedLanguage) ? instance.resolvedLanguage : DEFAULT_LOCALE) as Locale;
  return { locale, setLocale: (l: Locale) => instance.changeLanguage(l) };
}
