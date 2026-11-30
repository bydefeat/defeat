import { CloudArrowUpIcon, CodeIcon, DeviceMobileIcon, GlobeIcon, PackageIcon, UsersThreeIcon, type Icon } from '@phosphor-icons/react';
import { useSyncExternalStore } from 'react';
import en from './locales/en.json';
import vi from './locales/vi.json';

export type Lang = 'vi' | 'en';

export const SITE = 'https://defeat.vn';

export const TEXT: Record<Lang, typeof vi> = { vi, en };

export const defeatUrl = (lang: Lang, path: string) => `https://defeat.vn${lang === 'en' ? '/en' : ''}${path}`;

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

export type TechCat = keyof typeof vi.tech.categories;
export const TECH: { slug: keyof typeof vi.tech.items; name: string; url: string; color: string; cat: TechCat; dark: boolean; cover: boolean }[] = [
  { slug: 'typescript', name: 'TypeScript', url: 'https://www.typescriptlang.org', color: '#3178c6', cat: 'lang', dark: false, cover: true },
  { slug: 'react', name: 'React', url: 'https://react.dev', color: '#61dafb', cat: 'frontend', dark: true , cover: true },
  { slug: 'nextdotjs', name: 'Next.js', url: 'https://nextjs.org', color: '#a1a1aa', cat: 'frontend', dark: false , cover: true },
  { slug: 'astro', name: 'Astro', url: 'https://astro.build', color: '#bc52ee', cat: 'frontend', dark: true , cover: true },
  { slug: 'nodedotjs', name: 'Node.js', url: 'https://nodejs.org', color: '#5fa04e', cat: 'backend', dark: false , cover: true },
  { slug: 'bun', name: 'Bun', url: 'https://bun.sh', color: '#f9a8d4', cat: 'backend', dark: false , cover: true },
  { slug: 'nestjs', name: 'NestJS', url: 'https://nestjs.com', color: '#e0234e', cat: 'backend', dark: false , cover: true },
  { slug: 'go', name: 'Go', url: 'https://go.dev', color: '#00add8', cat: 'lang', dark: false , cover: true },
  { slug: 'rust', name: 'Rust', url: 'https://www.rust-lang.org', color: '#ce422b', cat: 'lang', dark: true , cover: true },
  { slug: 'c', name: 'C', url: 'https://en.cppreference.com/w/c', color: '#a8b9cc', cat: 'lang', dark: false, cover: true },
  { slug: 'cplusplus', name: 'C++', url: 'https://isocpp.org', color: '#00599c', cat: 'lang', dark: false, cover: true },
  { slug: 'csharp', name: 'C#', url: 'https://learn.microsoft.com/dotnet/csharp/', color: '#512bd4', cat: 'lang', dark: false, cover: false },
  { slug: 'dotnet', name: '.NET', url: 'https://dotnet.microsoft.com', color: '#512bd4', cat: 'backend', dark: false, cover: false },
  { slug: 'blazor', name: 'Blazor', url: 'https://dotnet.microsoft.com/apps/aspnet/web-apps/blazor', color: '#512bd4', cat: 'frontend', dark: false, cover: false },
  { slug: 'python', name: 'Python', url: 'https://www.python.org', color: '#3776ab', cat: 'lang', dark: false, cover: true },
  { slug: 'java', name: 'Java', url: 'https://dev.java', color: '#f89820', cat: 'lang', dark: false, cover: true },
  { slug: 'spring-boot', name: 'Spring Boot', url: 'https://spring.io/projects/spring-boot', color: '#6db33f', cat: 'backend', dark: false , cover: true },
  { slug: 'flutter', name: 'Flutter', url: 'https://flutter.dev', color: '#02569b', cat: 'mobile', dark: false , cover: true },
  { slug: 'postgresql', name: 'PostgreSQL', url: 'https://www.postgresql.org', color: '#336791', cat: 'data', dark: false, cover: true },
  { slug: 'mysql', name: 'MySQL', url: 'https://www.mysql.com', color: '#4479a1', cat: 'data', dark: true , cover: true },
  { slug: 'mongodb', name: 'MongoDB', url: 'https://www.mongodb.com', color: '#47a248', cat: 'data', dark: true , cover: true },
  { slug: 'redis', name: 'Redis', url: 'https://redis.io', color: '#ff4438', cat: 'data', dark: false , cover: true },
  { slug: 'docker', name: 'Docker', url: 'https://www.docker.com', color: '#2496ed', cat: 'devops', dark: false , cover: true },
  { slug: 'kubernetes', name: 'Kubernetes', url: 'https://kubernetes.io', color: '#326ce5', cat: 'devops', dark: false, cover: false },
  { slug: 'aws', name: 'AWS', url: 'https://aws.amazon.com', color: '#ff9900', cat: 'devops', dark: true , cover: false },
  { slug: 'cloudflare', name: 'Cloudflare', url: 'https://www.cloudflare.com', color: '#f38020', cat: 'devops', dark: false , cover: true },
  { slug: 'tailwind-css', name: 'Tailwind CSS', url: 'https://tailwindcss.com', color: '#06b6d4', cat: 'frontend', dark: false , cover: true },
  { slug: 'figma', name: 'Figma', url: 'https://www.figma.com', color: '#f24e1e', cat: 'design', dark: false , cover: true },
];

export const LANGS: { code: Lang; name: string; flag: string }[] = [
  { code: 'vi', name: 'Tiếng Việt', flag: '/flags/vn.svg' },
  { code: 'en', name: 'English', flag: '/flags/gb.svg' },
];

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
    () => 'vi',
  );
}

export const CONTACT = {
  email: 'contact@defeat.vn',
  phone: '+84 935 974 907',
  tel: '+84935974907',
  zalo: 'https://zalo.me/84935974907',
  telegram: 'https://t.me/vanixjnk',
  telegramHandle: '@vanixjnk',
  news: 'https://t.me/bydefeat',
  chat: 'https://t.me/defeatcommunity',
  facebook: 'https://www.facebook.com/vanixjnk',
  github: 'https://github.com/bydefeat',
};

export const BANK = { name: 'MB Bank', bin: '970422', number: '100000001', holder: 'NGUYEN DINH BAO' };
