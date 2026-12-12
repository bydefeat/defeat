import { docsLlms } from "~/lib/source";
import type { Route } from "./+types/llms";

export async function loader({ request }: Route.LoaderArgs) {
  return (await docsLlms.serve(new URL(request.url).pathname)) ?? new Response(null, { status: 404 });
}
