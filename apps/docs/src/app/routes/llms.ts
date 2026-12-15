import { index } from "~/lib/llms";

export function loader() {
  return new Response(index(), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
