// Pages that are not prerendered (the reference) are served the SPA shell, which renders them in the browser.
// A missing .data file is a page that does not exist.
export default {
  async fetch(request: Request, env: { ASSETS: { fetch: (r: Request) => Promise<Response> } }) {
    if (new URL(request.url).pathname.endsWith(".data")) return new Response(null, { status: 404 });
    const shell = await env.ASSETS.fetch(new Request(new URL("/__spa-fallback", request.url), request));
    return new Response(shell.body, { status: 200, headers: shell.headers });
  },
};
