// Site-wide facts in one place: change them here, not in components.
export const site = {
  name: "DEFEAT",
  url: "https://defeat.vn",
  description: "DEFEAT đồng hành cùng doanh nghiệp từ ý tưởng đến vận hành.",
  locale: "vi",
} as const;

// Builds the meta tags for a route; pass only what differs from the defaults.
export function pageMeta({ title, description = site.description }: { title?: string; description?: string } = {}) {
  return [
    { title: title ? `${title} | ${site.name}` : site.name },
    { name: "description", content: description },
  ];
}
