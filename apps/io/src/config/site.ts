import { CONTACT, URLS } from "@defeat/ui/lib/brand";

export const site = {
  name: "DEFEAT IO",
  description: "Hạ tầng, kiến trúc và quy trình phía sau các sản phẩm DEFEAT, chia sẻ công khai.",
  url: URLS.io,
};

export const SITES = [
  { text: "Trang chủ", url: URLS.main },
  { text: "Trợ giúp", url: URLS.help },
  { text: "Tài liệu", url: URLS.docs },
  { text: "IO", url: "/", active: true },
];

export const contact = CONTACT;
export const urls = URLS;
