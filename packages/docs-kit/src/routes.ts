import { index, layout, route } from "@react-router/dev/routes";
import { readPages } from "./content";

export function docsRoutes(dir = "content") {
  const pages = readPages(dir).map((p) => {
    const file = `../../${dir}/${p.file}`;
    return p.slug ? route(p.slug, file) : index(file);
  });
  return [layout("routes/layout.tsx", pages)];
}

export const docsPaths = (dir = "content") => readPages(dir).map((p) => "/" + p.slug);
