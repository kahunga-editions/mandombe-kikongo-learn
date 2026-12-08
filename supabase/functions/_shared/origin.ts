// Return destinations for payment pages are limited to the site's own addresses,
// so a forged Origin header cannot send a buyer elsewhere.
const SITE_ORIGIN = "https://nzomikanda.com";
const ALLOWED_ORIGINS = new Set([
  SITE_ORIGIN,
  "https://www.nzomikanda.com",
  "https://mandombe-kikongo-learn.lovable.app",
  "https://id-preview--a3967b0c-4a2c-4bd4-a536-68ea69282536.lovable.app",
]);

export function safeOrigin(req: Request): string {
  const origin = req.headers.get("origin") ?? "";
  return ALLOWED_ORIGINS.has(origin) ? origin : SITE_ORIGIN;
}
