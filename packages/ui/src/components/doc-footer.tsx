import { Button } from "@defeat/ui/components/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@defeat/ui/components/tooltip";
import { WordmarkGlow } from "@defeat/ui/components/wordmark-glow";
import { CONTACT, URLS } from "@defeat/ui/lib/brand";
import { ArrowUpRight, FilesContent, Robot, Sitemap } from "defeat-icons-react";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { Link } from "react-router";
import { ChannelGlyph, GithubGlyph, TelegramGlyph, ZaloGlyph } from "@defeat/ui/components/social-icons";
import { ThemeSwitch } from "@defeat/ui/components/theme-switch";

type Item = { name: string; url: string; meta?: ReactNode };
type Resource = { text: string; url: string };
type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const LABELS = {
  resources: "Tài nguyên",
  contact: "Liên hệ",
  support: "Gửi yêu cầu hỗ trợ",
  rights: "Bảo lưu mọi quyền.",
  news: "Kênh tin",
  llms: "llms.txt: mục lục tài liệu cho AI",
  llmsFull: "llms-full.txt: toàn bộ nội dung cho AI",
  sitemap: "sitemap.xml: sơ đồ trang",
};

const FOCUS = "rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring";
const LINK = `group inline-flex w-fit items-center gap-1.5 text-sm text-fd-muted-foreground transition-colors hover:text-fd-foreground ${FOCUS}`;

const SOCIAL_BTN = [
  "size-10 rounded-full text-fd-foreground/70 transition duration-150 ease-in-out hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring",
  "bg-[radial-gradient(120%_100%_at_50%_0%,rgb(255_255_255)_0%,rgb(0_0_0/0.04)_100%)] shadow-[inset_0_1px_0_rgb(255_255_255),inset_0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.06)] hover:bg-[radial-gradient(120%_100%_at_50%_0%,rgb(255_255_255)_0%,rgb(0_0_0/0.08)_100%)]",
  "dark:bg-[radial-gradient(120%_100%_at_50%_0%,rgb(255_255_255/0.14)_0%,rgb(255_255_255/0.03)_55%,rgb(255_255_255/0.01)_100%)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.16),inset_0_0_0_1px_rgb(255_255_255/0.07),0_2px_6px_rgb(0_0_0/0.5)]",
  "dark:hover:bg-[radial-gradient(120%_100%_at_50%_0%,rgb(255_255_255/0.2)_0%,rgb(255_255_255/0.05)_55%,rgb(255_255_255/0.02)_100%)]",
].join(" ");

const MACHINE: { key: "llms" | "llmsFull" | "sitemap"; url: string; icon: Icon }[] = [
  { key: "llms", url: "/llms.txt", icon: Robot },
  { key: "llmsFull", url: "/llms-full.txt", icon: FilesContent },
  { key: "sitemap", url: "/sitemap.xml", icon: Sitemap },
];

const SOCIAL: { label: string; url: string; icon: Icon }[] = [
  { label: "Zalo", url: CONTACT.zalo, icon: ZaloGlyph },
  { label: "Telegram", url: CONTACT.telegram, icon: TelegramGlyph },
  { label: "news", url: CONTACT.news, icon: ChannelGlyph },
  { label: "GitHub", url: CONTACT.github, icon: GithubGlyph },
];

function Tip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent sideOffset={6}>{label}</TooltipContent>
    </Tooltip>
  );
}

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <nav aria-label={title} className="flex flex-col gap-5">
      <h3 className="text-sm font-medium text-fd-foreground">{title}</h3>
      <ul className="flex flex-col gap-3.5">{children}</ul>
    </nav>
  );
}

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={LINK}>
      {children}
      <ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-70 text-zinc-500" />
    </a>
  );
}

export function DocFooter({
  description,
  columns,
  resources,
  shell = "mx-auto w-full max-w-(--fd-layout-width) px-4 md:px-6",
  theme = true,
  labels: custom,
}: {
  description: ReactNode;
  columns: { title: string; items: Item[] }[];
  resources: Resource[];
  shell?: string;
  theme?: boolean;
  labels?: Partial<typeof LABELS>;
}) {
  const labels = { ...LABELS, ...custom };
  return (
    <TooltipProvider delayDuration={200}>
      <footer className="relative mt-auto overflow-hidden bg-fd-background">
        <div className={`${shell} pt-16 text-fd-foreground md:pt-24`}>
          <div className="relative aspect-[1330/178]">
            <div className="absolute inset-x-0 top-0">
              <WordmarkGlow />
            </div>
          </div>
        </div>

        <div className="relative z-10 border-t bg-fd-background">
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 left-1/2 hidden h-px w-[40%] max-w-full -translate-1/2 bg-linear-to-r from-transparent via-[rgb(143_143_143/0.67)] to-transparent dark:block"
          />
          <div className={`${shell} grid gap-12 py-14 md:py-20 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,2fr)] lg:gap-20`}>
            <div className="flex flex-col gap-6">
              <p className="max-w-sm text-sm leading-relaxed text-pretty text-fd-muted-foreground">{description}</p>
              <div className="flex items-center gap-4">
                {SOCIAL.map(({ label: raw, url, icon: Icon }) => {
                  const label = raw === "news" ? labels.news : raw;
                  return (
                    <Tip key={url} label={label}>
                      <Button asChild variant="ghost" size="icon" className={SOCIAL_BTN}>
                        <a href={url} target="_blank" rel="noopener" aria-label={label}>
                          <Icon className="size-[1.125rem] drop-shadow-[0_1px_1px_rgb(0_0_0/0.4)]" />
                        </a>
                      </Button>
                    </Tip>
                  );
                })}
              </div>
            </div>

            <div className={`grid grid-cols-2 gap-x-8 gap-y-12 ${columns.length > 1 ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
              {columns.map((col) => (
                <Column key={col.title} title={col.title}>
                  {col.items.map((p) => (
                    <li key={p.url}>
                      <Link to={p.url} className={LINK}>
                        {p.name}
                        {p.meta !== undefined && <span className="text-xs text-fd-muted-foreground/60 tabular-nums">{p.meta}</span>}
                      </Link>
                    </li>
                  ))}
                </Column>
              ))}

              <Column title={labels.resources}>
                {resources.map((l) => (
                  <li key={l.url}>
                    <External href={l.url}>{l.text}</External>
                  </li>
                ))}
              </Column>

              <Column title={labels.contact}>
                <li>
                  <a href={`mailto:${CONTACT.email}`} className={LINK}>
                    {CONTACT.email}
                  </a>
                </li>
                <li>
                  <a href={`tel:${CONTACT.tel}`} className={`${LINK} tabular-nums`}>
                    {CONTACT.phone}
                  </a>
                </li>
                <li>
                  <External href={`${URLS.main}/contact`}>{labels.support}</External>
                </li>
              </Column>
            </div>
          </div>

          <div className="border-t">
            <div className={`${shell} flex flex-col-reverse items-center gap-5 py-6 sm:flex-row sm:justify-between sm:gap-4 sm:py-5`}>
              <p className="text-center text-xs text-fd-muted-foreground">
                © {new Date().getFullYear()} DEFEAT. {labels.rights}
              </p>
              <div className="flex items-center gap-2">
                {theme && <ThemeSwitch />}
                <div className="flex items-center rounded-full border border-fd-border p-0.5">
                  {MACHINE.map(({ key, url, icon: Icon }) => (
                    <Tip key={url} label={labels[key]}>
                      <Button
                        asChild
                        variant="ghost"
                        size="icon"
                        className="size-6 rounded-full text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring"
                      >
                        <a href={url} target="_blank" rel="noopener" aria-label={labels[key]}>
                          <Icon className="size-3.5" />
                        </a>
                      </Button>
                    </Tip>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </TooltipProvider>
  );
}
