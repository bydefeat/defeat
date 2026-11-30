import { useSyncExternalStore } from 'react';
import en from './locales/en.json';
import vi from './locales/vi.json';

export type Lang = 'vi' | 'en';

export const SITE = 'https://defeat.vn';
export const DISCORD = 'https://discord.gg/mCKAHD7SM2';

// Mỗi ngôn ngữ một file trong app/locales/. vi.json là chuẩn:
// file nào thiếu hoặc sai key so với vi.json thì typecheck báo lỗi ngay.
export const TEXT: Record<Lang, typeof vi> = { vi, en };

export const LANGS: { code: Lang; name: string; flag: string }[] = [
  { code: 'vi', name: 'Tiếng Việt', flag: '/flags/vn.svg' },
  { code: 'en', name: 'English', flag: '/flags/gb.svg' },
];

// Ngôn ngữ đổi tại chỗ, URL giữ nguyên. Lựa chọn lưu trong localStorage.
// HTML prerender luôn là tiếng Việt; script trong <head> (root.tsx) gắn sẵn <html lang> theo lựa chọn đã lưu.
const KEY = 'lang';
const listeners = new Set<() => void>();

function saved(): Lang {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi';
  } catch {
    return 'vi';
  }
}

export function setLang(lang: Lang) {
  try {
    localStorage.setItem(KEY, lang);
  } catch {}
  document.documentElement.lang = lang;
  listeners.forEach((f) => f());
}

export function useLang(): Lang {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    saved,
    () => 'vi', // lúc prerender và lúc hydrate
  );
}
