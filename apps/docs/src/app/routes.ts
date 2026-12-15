import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/docs.tsx", { id: "home" }),
  route("api/search/:lang", "routes/search.ts"),
  route("llms.mdx/*", "routes/llms.mdx.ts"),
  route("llms.txt", "routes/llms.ts"),
  route("llms-full.txt", "routes/llms-full.ts"),
  route("sitemap.xml", "routes/sitemap.ts"),
  route("robots.txt", "routes/robots.ts"),
  route("_headers", "routes/headers.ts"),
  route(":pkg/functions/:name?", "routes/reference.tsx", { id: "functions" }),
  route(":pkg/events/:name?", "routes/reference.tsx", { id: "events" }),
  route(":pkg/enums/:name?", "routes/reference.tsx", { id: "enums" }),
  route("*", "routes/docs.tsx"),
] satisfies RouteConfig;
