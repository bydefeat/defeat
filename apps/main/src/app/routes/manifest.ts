import { site } from "~/config/site";

export const loader = () =>
  Response.json(
    {
      name: site.name,
      short_name: site.name,
      description: site.description,
      lang: site.locale,
      start_url: "/",
      display: "standalone",
      background_color: site.themeColor,
      theme_color: site.themeColor,
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
