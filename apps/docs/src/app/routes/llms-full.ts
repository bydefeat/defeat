import { full } from "~/lib/llms";

export async function loader() {
  return new Response(await full(), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
