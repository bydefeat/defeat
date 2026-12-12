import { BrandMark, BrandWordmark, Branded } from "@defeat/ui/components/brand";
import { Separator } from "@defeat/ui/components/separator";
import { host, URLS } from "@defeat/ui/lib/brand";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { useTranslation } from "react-i18next";
import { ArrowIcon, GithubIcon, MailIcon, PhoneIcon, TelegramIcon, ZaloIcon } from "~/components/icons";
import { Link } from "~/components/link";
import { contact, site } from "~/config/site";
import { FOCUS } from "~/features/hero/hero";

const SERVICES = [
  ["custom-software", "software"],
  ["web-development", "web"],
  ["mobile-apps", "mobile"],
  ["dedicated-team", "team"],
  ["source-code-solutions", "source"],
  ["cloud-devops", "cloud"],
] as const;

const ITEM = `${FOCUS} rounded-sm text-sm text-white/55 transition-colors hover:text-white`;

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="text-xs font-medium text-white/35">{title}</h2>
      <ul className="mt-5 flex flex-col gap-3">{children}</ul>
    </div>
  );
}

function External({ href, Icon, children }: { href: string; Icon: ComponentType<SVGProps<SVGSVGElement>>; children: ReactNode }) {
  const external = href.startsWith("http");
  return (
    <li>
      <a href={href} {...(external && { target: "_blank", rel: "noopener" })} className={`${ITEM} inline-flex items-center gap-2.5`}>
        <Icon aria-hidden className="size-3.5 shrink-0 opacity-70" />
        {children}
      </a>
    </li>
  );
}

export function SiteFooter() {
  const { t } = useTranslation();

  return (
    <footer className="relative z-10 overflow-hidden border-t border-white/10 bg-black">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 pt-20 pb-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-10">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link to="/" aria-label="DEFEAT" className={`${FOCUS} inline-flex items-center gap-3 rounded-md text-white`}>
            <BrandMark className="h-7 w-auto" />
            <BrandWordmark className="h-4 w-auto" />
          </Link>
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-pretty text-white/50">
            <Branded text={t("footer.about")} className="inline-block h-[0.68em] w-auto align-baseline text-white/80" />
          </p>
          <div className="mt-8 flex flex-col gap-1.5">
            <a
              href={`mailto:${contact.email}`}
              className={`${FOCUS} w-fit rounded-sm text-lg font-semibold tracking-tight text-white hover:text-white/75`}
            >
              {contact.email}
            </a>
            <a href={`tel:${contact.tel}`} className={`${ITEM} inline-flex w-fit items-center gap-2 tabular-nums`}>
              <PhoneIcon aria-hidden className="size-3.5" />
              {contact.phone}
            </a>
          </div>
        </div>

        <Column title={t("nav.services")}>
          {SERVICES.map(([slug, key]) => (
            <li key={slug}>
              <Link to={`/services/${slug}`} className={ITEM}>
                {t(`services.${key}.title`)}
              </Link>
            </li>
          ))}
        </Column>

        <Column title={t("nav.products")}>
          <li>
            <Link to="/products/defeat-softcard" className={ITEM}>
              DEFEAT Softcard
            </Link>
          </li>
          <li>
            <Link to="/products/defeat-mmostore" className={ITEM}>
              DEFEAT MMOStore
            </Link>
          </li>
          <li>
            <Link to="/products" className={ITEM}>
              {t("nav.products")}
            </Link>
          </li>
          <li>
            <Link to="/contact" className={ITEM}>
              {t("nav.contact")}
            </Link>
          </li>
          <li>
            <a href={URLS.help} className={ITEM}>
              {host(URLS.help)}
            </a>
          </li>
          <li>
            <a href={URLS.docs} className={ITEM}>
              {host(URLS.docs)}
            </a>
          </li>
        </Column>

        <Column title={t("footer.connect")}>
          <External href={contact.zalo} Icon={ZaloIcon}>
            Zalo
          </External>
          <External href={contact.telegram} Icon={TelegramIcon}>
            Telegram
          </External>
          <External href={contact.news} Icon={TelegramIcon}>
            Telegram Channel
          </External>
          <External href={contact.github} Icon={GithubIcon}>
            GitHub
          </External>
          <External href={`mailto:${contact.email}`} Icon={MailIcon}>
            Email
          </External>
        </Column>
      </div>

      <div className="mx-auto max-w-6xl px-5">
        <Separator className="bg-white/10" />
        <div className="flex flex-wrap items-center justify-between gap-4 py-8 text-xs text-white/35">
          <span>
            © {new Date().getFullYear()} DEFEAT · {host(site.url)}
          </span>
          <a href="#" className={`${FOCUS} inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-white`}>
            {t("footer.top")}
            <ArrowIcon aria-hidden className="size-3.5 -rotate-45" />
          </a>
        </div>
      </div>
    </footer>
  );
}
