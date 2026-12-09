import { SiteLogo } from "@defeat/ui/components/site-intro";
import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { links } from "~/config/site";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <SiteLogo />,
      url: "/",
    },
    links: [{ text: "Liên hệ hỗ trợ", url: links.contact, external: true }],
  };
}

export const homeOptions: BaseLayoutProps = { nav: { enabled: false } };
