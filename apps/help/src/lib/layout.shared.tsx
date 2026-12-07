import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { HelpLogo } from "~/components/intro";
import { links } from "~/config/site";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <HelpLogo />,
      url: "/",
    },
    themeSwitch: { enabled: false },
    links: [
      { text: "defeat.vn", url: links.home, external: true },
      { text: "Liên hệ hỗ trợ", url: links.contact, external: true },
    ],
  };
}
