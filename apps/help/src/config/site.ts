import { CONTACT, URLS } from "@defeat/ui/lib/brand";
import type { Site } from "@defeat/docs-kit/docs-layout";

export const site: Site = {
  name: "DEFEAT Hỗ trợ",
  description: "Hướng dẫn sử dụng sản phẩm và dịch vụ DEFEAT.",
  locale: "vi",
};

export const links = {
  home: URLS.main,
  contact: `${URLS.main}/contact`,
};

export const contact = CONTACT;
