import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/docs.tsx", { id: "home" }),
  route("api/search", "routes/search.ts"),
  route("llms.mdx/*", "routes/llms.mdx.ts"),
  route("llms.txt", "routes/llms.ts", { id: "llms" }),
  route("llms-full.txt", "routes/llms.ts", { id: "llms-full" }),
  route("sitemap.xml", "routes/sitemap.ts"),
  route("robots.txt", "routes/robots.ts"),
  route("*", "routes/docs.tsx"),
] satisfies RouteConfig;
