import type { CookieOptionsWithName } from "@supabase/ssr";

/** A sessão da gestão só é lida no servidor: o JavaScript da página não a vê. */
export const opcoesCookies: CookieOptionsWithName = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_SITE_URL?.startsWith("http://"),
  sameSite: "lax",
  path: "/",
};
