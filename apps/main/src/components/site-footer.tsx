import { Branded } from "@defeat/ui/components/brand";
import { DocFooter } from "@defeat/ui/components/doc-footer";
import { CONTACT, URLS } from "@defeat/ui/lib/brand";
import { useTranslation } from "react-i18next";

const SERVICES = [
  ["custom-software", "software"],
  ["web-development", "web"],
  ["mobile-apps", "mobile"],
  ["dedicated-team", "team"],
  ["source-code-solutions", "source"],
  ["cloud-devops", "cloud"],
] as const;

export function SiteFooter() {
  const { t } = useTranslation();

  return (
    <DocFooter
      shell="mx-auto w-full max-w-6xl px-5"
      theme={false}
      description={<Branded text={t("footer.about")} className="inline-block h-[0.68em] w-auto align-baseline text-fd-foreground/80" />}
      columns={[
        {
          title: t("nav.services"),
          items: SERVICES.map(([slug, key]) => ({ name: t(`services.${key}.title`), url: `/services/${slug}` })),
        },
        {
          title: t("nav.products"),
          items: [
            { name: "DEFEAT Softcard", url: "/products/defeat-softcard" },
            { name: "DEFEAT MMOStore", url: "/products/defeat-mmostore" },
            { name: t("footer.allProducts"), url: "/products" },
          ],
        },
      ]}
      resources={[
        { text: t("footer.help"), url: URLS.help },
        { text: t("footer.docs"), url: URLS.docs },
        { text: t("footer.io"), url: URLS.io },
        { text: t("footer.news"), url: CONTACT.news },
      ]}
      labels={{
        resources: t("footer.resources"),
        contact: t("footer.contact"),
        support: t("footer.support"),
        rights: t("footer.rights"),
        news: t("footer.news"),
        llms: t("footer.llms"),
        llmsFull: t("footer.llmsFull"),
        sitemap: t("footer.sitemap"),
      }}
    />
  );
}
