import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { links } from "~/config/site";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <>
          <img src="/defeat-logo.svg" alt="" width={22} height={22} className="size-5.5" />
          <img src="/defeat-text.svg" alt="DEFEAT" width={78} height={16} className="h-3.5 w-auto" />
          <span className="text-fd-muted-foreground">Trợ giúp</span>
        </>
      ),
      url: "/",
    },
    themeSwitch: { enabled: false },
    links: [
      { text: "defeat.vn", url: links.home, external: true },
      { text: "Liên hệ hỗ trợ", url: links.contact, external: true },
    ],
  };
}
