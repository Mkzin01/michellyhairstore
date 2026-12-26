import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { clienteServidor } from "../supabase/servidor";

export type Acesso = "admin" | "sem-sessao" | "sem-permissao";

export const verAcesso = cache(async () => {
  const supabase = await clienteServidor();
  // getUser confirma a sessão com o Supabase, não confia só no cookie.
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { acesso: "sem-sessao" as Acesso, supabase };
  const { data, error } = await supabase
    .from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (error) throw new Error(`Não foi possível confirmar o acesso: ${error.message}`);
  return { acesso: (data ? "admin" : "sem-permissao") as Acesso, supabase };
});

/** Usar em todas as páginas e ações da gestão. */
export async function exigirAdmin() {
  const { acesso, supabase } = await verAcesso();
  if (acesso !== "admin") redirect("/gestao/entrar");
  return supabase;
}
