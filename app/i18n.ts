import { CloudArrowUpIcon, CodeIcon, DeviceMobileIcon, GlobeIcon, PackageIcon, UsersThreeIcon, type Icon } from '@phosphor-icons/react';
import { useSyncExternalStore } from 'react';
import en from './locales/en.json';
import vi from './locales/vi.json';

export type Lang = 'vi' | 'en';

export const SITE = 'https://defeat.vn';

// Mỗi ngôn ngữ một file trong app/locales/. vi.json là chuẩn:
// file nào thiếu hoặc sai key so với vi.json thì typecheck báo lỗi ngay.
export const TEXT: Record<Lang, typeof vi> = { vi, en };

// Trang dịch vụ / sản phẩm nằm trên defeat.vn (tiếng Anh có tiền tố /en)
export const defeatUrl = (lang: Lang, path: string) => `https://defeat.vn${lang === 'en' ? '/en' : ''}${path}`;

// Dữ liệu không phải chữ (slug, icon, ảnh, giá); chữ nằm trong locales/*.json theo slug
// Icon: Phosphor kiểu duotone (MIT), dùng weight="duotone" khi vẽ
export const SERVICES: { slug: keyof typeof vi.services; icon: Icon }[] = [
  { slug: 'custom-software', icon: CodeIcon },
  { slug: 'web-development', icon: GlobeIcon },
  { slug: 'mobile-apps', icon: DeviceMobileIcon },
  { slug: 'dedicated-team', icon: UsersThreeIcon },
  { slug: 'source-code-solutions', icon: PackageIcon },
  { slug: 'cloud-devops', icon: CloudArrowUpIcon },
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
