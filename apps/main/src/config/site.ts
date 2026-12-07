import { TECH } from "~/config/tech";
import vi from "~/locales/vi.json";

export const site = {
  name: "DEFEAT",
  url: "https://defeat.vn",
  title: "DEFEAT | Xây phần mềm cho doanh nghiệp, từ ý tưởng đến vận hành",
  description:
    "DEFEAT đồng hành cùng doanh nghiệp từ ý tưởng đến vận hành: phát triển phần mềm theo yêu cầu, đội ngũ kỹ thuật riêng và mã nguồn, giải pháp sẵn sàng triển khai.",
  locale: "vi",
  ogLocale: "vi_VN",
  ogLocaleAlternates: ["en_US", "zh_CN", "th_TH", "ko_KR", "ja_JP", "km_KH", "lo_LA", "my_MM", "bn_BD"],
  ogImage: { path: "/og.png", width: 1200, height: 630, alt: "DEFEAT: Software built for your business, from idea to operation." },
  themeColor: "#0a0a0a",
  pages: ["/"],
} as const;

export const contact = {
  email: "contact@defeat.vn",
  phone: "+84 935 974 907",
  tel: "+84935974907",
  zalo: "https://zalo.me/84935974907",
  telegram: "https://t.me/vanixjnk",
  news: "https://t.me/bydefeat",
  github: "https://github.com/bydefeat",
} as const;

const absolute = (path: string) => new URL(path, site.url).href;

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#organization`,
      name: site.name,
      url: site.url,
      logo: absolute("/icon-512.png"),
      image: absolute(site.ogImage.path),
      description: site.description,
      email: contact.email,
      telephone: contact.tel,
      sameAs: [contact.github, contact.news],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        email: contact.email,
        telephone: contact.tel,
        url: contact.zalo,
        availableLanguage: ["vi", "en"],
      },
      slogan: `${vi.hero.titleTop} ${vi.hero.titleBefore} ${vi.hero.titleAfter}`,
      knowsAbout: TECH.map(([, name]) => name),
      knowsLanguage: ["vi", "en", "zh", "th", "ko", "ja", "km", "lo", "my", "bn"],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: vi.nav.services,
        itemListElement: Object.values(vi.services).map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.title, description: s.desc, provider: { "@id": `${site.url}/#organization` } },
        })),
      },
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      name: site.name,
      url: site.url,
      inLanguage: ["vi", "en", "zh", "th", "ko", "ja", "km", "lo", "my", "bn"],
      publisher: { "@id": `${site.url}/#organization` },
    },
  ],
};

export function pageMeta({ title, description = site.description, path = "/" }: { title?: string; description?: string; path?: string } = {}) {
  const fullTitle = title ? `${title} | ${site.name}` : site.title;
  const url = absolute(path);
  const image = absolute(site.ogImage.path);
  return [
    { title: fullTitle },
    { name: "description", content: description },
    { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: site.name },
    { property: "og:url", content: url },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:locale", content: site.ogLocale },
    ...site.ogLocaleAlternates.map((content) => ({ property: "og:locale:alternate", content })),
    { property: "og:image", content: image },
    { property: "og:image:secure_url", content: image },
    { property: "og:image:type", content: "image/png" },
    { property: "og:image:width", content: String(site.ogImage.width) },
    { property: "og:image:height", content: String(site.ogImage.height) },
    { property: "og:image:alt", content: site.ogImage.alt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: site.ogImage.alt },
    { "script:ld+json": structuredData },
  ];
}
