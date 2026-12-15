export const loader = () =>
  new Response(
    `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/tech/*
  Cache-Control: public, max-age=604800

/*.txt
  Content-Type: text/plain; charset=utf-8
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
