import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseChave, supabaseUrl } from "../ambiente";
import { opcoesCookies } from "./cookies";

/** Cliente com a sessão de quem está na gestão. O RLS aplica-se sempre. */
export async function clienteServidor() {
  const loja = await cookies();
  return createServerClient(supabaseUrl, supabaseChave, {
    cookieOptions: opcoesCookies,
    cookies: {
      getAll: () => loja.getAll(),
      setAll(novos) {
        try {
          for (const { name, value, options } of novos) loja.set(name, value, options);
        } catch {
          // Numa página não se podem escrever cookies: o middleware.ts renova a sessão.
        }
      },
    },
  });
}
