import { useSyncExternalStore } from 'react';
import en from './locales/en.json';
import vi from './locales/vi.json';

export type Lang = 'vi' | 'en';

export const SITE = 'https://defeat.vn';
export const DISCORD = 'https://discord.gg/mCKAHD7SM2';

// Mỗi ngôn ngữ một file trong app/locales/. vi.json là chuẩn:
// file nào thiếu hoặc sai key so với vi.json thì typecheck báo lỗi ngay.
export const TEXT: Record<Lang, typeof vi> = { vi, en };

// Trang dịch vụ / sản phẩm nằm trên defeat.vn (tiếng Anh có tiền tố /en)
export const defeatUrl = (lang: Lang, path: string) => `https://defeat.vn${lang === 'en' ? '/en' : ''}${path}`;

// Dữ liệu không phải chữ (slug, icon, ảnh, giá); chữ nằm trong locales/*.json theo slug
export const SERVICES: { slug: keyof typeof vi.services; icon: string }[] = [
  { slug: 'custom-software', icon: 'M16 18l6-6-6-6M8 6l-6 6 6 6' },
  { slug: 'web-development', icon: 'M12 2a10 10 0 100 20 10 10 0 000-20zM2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20' },
  { slug: 'mobile-apps', icon: 'M7 2h10a1 1 0 011 1v18a1 1 0 01-1 1H7a1 1 0 01-1-1V3a1 1 0 011-1zM11 18h2' },
  { slug: 'dedicated-team', icon: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75' },
  { slug: 'source-code-solutions', icon: 'M21 16V8l-9-5-9 5v8l9 5 9-5zM3.3 7L12 12l8.7-5M12 22V12' },
  { slug: 'cloud-devops', icon: 'M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z' },
];

export const PRODUCTS: {
  slug: keyof typeof vi.products;
  title: string;
  icon: string;
  cover: string;
  priceVnd: number;
  techStack: string[];
}[] = [
  {
    slug: 'defeat-softcard',
    title: 'DEFEAT Softcard',
    icon: '/products/defeat-softcard/icon.webp',
    cover: '/products/defeat-softcard/thumbnail.webp',
    priceVnd: 5000000,
    techStack: ['Next.js 16', 'React 19', 'TypeScript', 'PostgreSQL'],
  },
];

export const formatVnd = (amount: number, lang: Lang) =>
  new Intl.NumberFormat(lang === 'vi' ? 'vi-VN' : 'en-US', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(amount);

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
