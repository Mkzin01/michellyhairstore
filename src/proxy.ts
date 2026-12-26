import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseChave, supabaseUrl } from "./lib/ambiente";
import { opcoesCookies } from "./lib/supabase/cookies";

const LIVRES = ["/gestao/entrar", "/gestao/recuperar", "/gestao/nova-palavra-passe"];

/**
 * Renova a sessão da gestão e manda para o login quem não a tem.
 * É só a primeira porta: cada página e cada ação voltam a verificar se a
 * pessoa está em `admins`, e a base de dados verifica outra vez.
 */
export async function proxy(pedido: NextRequest) {
  let resposta = NextResponse.next({ request: pedido });
  const supabase = createServerClient(supabaseUrl, supabaseChave, {
    cookieOptions: opcoesCookies,
    cookies: {
      getAll: () => pedido.cookies.getAll(),
      setAll(novos, cabecalhos) {
        for (const { name, value } of novos) pedido.cookies.set(name, value);
        resposta = NextResponse.next({ request: pedido });
        for (const { name, value, options } of novos) resposta.cookies.set(name, value, options);
        for (const [nome, valor] of Object.entries(cabecalhos)) resposta.headers.set(nome, valor);
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  if (data || LIVRES.includes(pedido.nextUrl.pathname) || pedido.method !== "GET") return resposta;

  const ida = NextResponse.redirect(new URL("/gestao/entrar", pedido.url));
  for (const c of resposta.cookies.getAll()) ida.cookies.set(c);
  return ida;
}

export const config = { matcher: ["/gestao", "/gestao/:path*"] };
