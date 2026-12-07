export default {
  fetch(req, env) {
    const url = new URL(req.url);
    if (url.protocol === "http:" || url.hostname === "www.defeat.vn") {
      url.protocol = "https:";
      url.hostname = "defeat.vn";
      return Response.redirect(url, 301);
    }
    return env.ASSETS.fetch(req);
  },
};
