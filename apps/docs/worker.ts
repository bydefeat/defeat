export default {
  async fetch(request: Request, env: { ASSETS: { fetch: (r: Request) => Promise<Response> } }) {
    const { pathname } = new URL(request.url);
    if (pathname.endsWith(".data") || pathname.startsWith("/llms.mdx/")) return new Response(null, { status: 404 });
    const shell = await env.ASSETS.fetch(new Request(new URL("/__spa-fallback", request.url), request));
    return new Response(shell.body, { status: 200, headers: shell.headers });
  },
};
