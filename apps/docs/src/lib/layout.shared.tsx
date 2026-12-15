import { SiteLogo } from "@defeat/ui/components/site-intro";
import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { URLS } from "@defeat/ui/lib/brand";
import { links } from "~/config/site";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <SiteLogo />,
      url: "/",
    },
    links: [
      { text: "Trang chủ", url: URLS.main, external: true },
      { text: "Trợ giúp", url: URLS.help, external: true },
      { text: "GitHub", url: links.github, external: true },
      { text: "Liên hệ hỗ trợ", url: links.contact, external: true },
    ],
  };
}

export const homeOptions: BaseLayoutProps = { nav: { enabled: false } };
