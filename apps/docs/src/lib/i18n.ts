import { defineI18n } from "fumadocs-core/i18n";
import { createContext, createElement, startTransition, use, useEffect, useState, type ReactNode } from "react";

export const i18n = defineI18n({
  languages: ["vi", "en"],
  defaultLanguage: "vi",
  hideLocale: "always",
  parser: "dir",
});

export type Lang = "vi" | "en";
export const LANGS: Lang[] = ["vi", "en"];
export const LANG_NAMES: Record<Lang, string> = { vi: "Tiếng Việt", en: "English" };

const KEY = "lang";
export const storedLang = (): Lang => (localStorage.getItem(KEY) === "en" ? "en" : "vi");

const LangContext = createContext<Lang>("vi");
let update: ((lang: Lang) => void) | undefined;

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>("vi");
  useEffect(() => {
    update = (l) => startTransition(() => set(l));
    update(storedLang());
    return () => {
      update = undefined;
    };
  }, []);
  return createElement(LangContext, { value: lang }, children);
}

export const useLang = () => use(LangContext);

export function setLang(lang: Lang) {
  localStorage.setItem(KEY, lang);
  update?.(lang);
}

const STRINGS = {
  vi: {
    title: "Tài liệu DefeatScript",
    description:
      "Tài liệu DefeatScript, ngôn ngữ low-code viết bot Discord, cùng DefeatDB, DefeatCanvas và DefeatLSP: hướng dẫn và tra cứu từng hàm, event, enum.",
    heroBadge: (pages: number) => `4 gói · ${pages} trang`,
    heroTitle: ["Viết bot Discord", "với DefeatScript"],
    heroText:
      "Ngôn ngữ low-code được kiểm tra trước khi bot chạy, hơn 1100 hàm, cơ sở dữ liệu, tạo ảnh và hỗ trợ trong editor. Mỗi hàm, event và enum có trang riêng.",
    searchHint: "Tìm hàm hoặc hướng dẫn, ví dụ: $sendMessage, sandbox, slash…",
    goTo: "Đi tới:",
    catalogEyebrow: "Hệ sinh thái",
    catalogTitle: "Chọn gói bạn đang dùng",
    catalogText: "DefeatScript là lõi; DefeatDB, DefeatCanvas và DefeatLSP mở rộng nó. Mỗi gói có hướng dẫn và trang tra cứu riêng.",
    pages: (n: number) => `${n} trang`,
    functions: (n: number) => `${n} hàm`,
    choosePackage: "Chọn gói",
    packages: "Các gói",
    prev: "Bài trước",
    next: "Bài sau",
    onThisPage: "Trong trang này",
    search: "Tìm kiếm",
    menu: "Menu",
    openMenu: "Mở menu",
    theme: "Đổi giao diện sáng/tối",
    language: "Ngôn ngữ",
    sections: "Các mục",
    sites: "Các trang DEFEAT",
    nav: "Điều hướng bài viết",
    breadcrumb: "Đường dẫn",
    footer:
      "Tài liệu chính thức của DefeatScript và các gói đi kèm: DefeatDB, DefeatCanvas, DefeatLSP. Hướng dẫn từ cài đặt đến bảo mật, kèm trang tra cứu cho từng hàm, event và enum.",
    resources: [
      ["Trang chủ DEFEAT", "main"],
      ["Trung tâm trợ giúp", "help"],
      ["Hạ tầng", "io"],
    ],
    notFound: "Không tìm thấy trang",
    notFoundText: "Trang có thể đã bị đổi tên hoặc gỡ bỏ.",
    error: "Có lỗi xảy ra",
    errorText: "Vui lòng tải lại trang.",
    backHome: "Về trang chủ tài liệu",
  },
  en: {
    title: "DefeatScript documentation",
    description:
      "Documentation for DefeatScript, the low-code language for Discord bots, and DefeatDB, DefeatCanvas and DefeatLSP: guides and a page for every function, event and enum.",
    heroBadge: (pages: number) => `4 packages · ${pages} pages`,
    heroTitle: ["Write Discord bots", "with DefeatScript"],
    heroText:
      "A low-code language checked before your bot starts, over 1100 functions, a database, image generation and editor support. Every function, event and enum has its own page.",
    searchHint: "Search a function or a guide, e.g. $sendMessage, sandbox, slash…",
    goTo: "Go to:",
    catalogEyebrow: "Ecosystem",
    catalogTitle: "Pick the package you use",
    catalogText: "DefeatScript is the core; DefeatDB, DefeatCanvas and DefeatLSP extend it. Each has its own guide and reference.",
    pages: (n: number) => `${n} pages`,
    functions: (n: number) => `${n} functions`,
    choosePackage: "Choose a package",
    packages: "Packages",
    prev: "Previous",
    next: "Next",
    onThisPage: "On this page",
    search: "Search",
    menu: "Menu",
    openMenu: "Open menu",
    theme: "Toggle light/dark theme",
    language: "Language",
    sections: "Sections",
    sites: "DEFEAT sites",
    nav: "Page navigation",
    breadcrumb: "Breadcrumb",
    footer:
      "The official documentation of DefeatScript and its packages: DefeatDB, DefeatCanvas, DefeatLSP. Guides from installation to security, with a reference page for every function, event and enum.",
    resources: [
      ["DEFEAT home", "main"],
      ["Help center", "help"],
      ["Infrastructure", "io"],
    ],
    notFound: "Page not found",
    notFoundText: "The page may have been renamed or removed.",
    error: "Something went wrong",
    errorText: "Please reload the page.",
    backHome: "Back to the docs home",
  },
} as const;

export const strings = (lang: Lang) => STRINGS[lang];

export const FUMADOCS: Record<Lang, Record<string, string>> = {
  en: {},
  vi: {
    "Search(search trigger)": "Tìm trong tài liệu",
    "Search(search dialog)": "Tìm trong tài liệu",
    "No results found(search dialog)": "Không tìm thấy kết quả",
    "Search failed(search dialog)": "Tìm kiếm lỗi",
    "On this page(table of contents)": "Trong trang này",
    "Table of Contents(inline table of contents)": "Mục lục",
    "No Headings(table of contents)": "Không có mục nào",
    "Next Page(pagination)": "Bài sau",
    "Previous Page(pagination)": "Bài trước",
    "Last updated on(page footer)": "Cập nhật lần cuối",
    "Hide Sidebar(sidebar)": "Ẩn thanh bên",
    "Show Sidebar(sidebar)": "Hiện thanh bên",
    "Collapse Sidebar(sidebar)(aria-label)": "Thu gọn thanh bên",
    "Open Sidebar(sidebar)(aria-label)": "Mở thanh bên",
    "Close Sidebar(sidebar)(aria-label)": "Đóng thanh bên",
    "Open Sidebar(aria-label)": "Mở thanh bên",
    "Close Sidebar(aria-label)": "Đóng thanh bên",
    "Open Search(search trigger)(aria-label)": "Mở tìm kiếm",
    "Close Search(search dialog)(aria-label)": "Đóng tìm kiếm",
    "Toggle Menu(home layout header)(aria-label)": "Mở menu",
    "Skip to Content(skip link)": "Bỏ qua đến nội dung",
    "Copy Text(code block)(aria-label)": "Sao chép",
    "Copied Text(code block)(aria-label)": "Đã sao chép",
    "Copy Anchor Link(heading anchor)(aria-label)": "Sao chép liên kết",
    "Copied Anchor Link(heading anchor)(aria-label)": "Đã sao chép liên kết",
  },
};
