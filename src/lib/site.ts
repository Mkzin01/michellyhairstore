import "server-only";

/** Endereço público da loja. O Netlify define URL automaticamente. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000"
).replace(/\/+$/, "");
