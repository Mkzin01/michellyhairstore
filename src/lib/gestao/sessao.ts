"use server";

import { redirect } from "next/navigation";
import { siteUrl } from "../site";
import { clienteServidor } from "../supabase/servidor";
import { verAcesso } from "./acesso";

export type EstadoFormulario = { erro?: string; mensagem?: string; email?: string; verificado?: boolean };

const texto = (f: FormData, campo: string) => {
  const v = f.get(campo);
  return typeof v === "string" ? v : "";
};

export async function entrar(_: EstadoFormulario, f: FormData): Promise<EstadoFormulario> {
  const email = texto(f, "email").trim();
  const password = texto(f, "password");
  if (!email || !password) return { erro: "Escreve o email e a palavra-passe.", email };

  const supabase = await clienteServidor();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.status === 429) return { erro: "Demasiadas tentativas. Espera uns minutos.", email };
    if (error.code === "invalid_credentials") return { erro: "Email ou palavra-passe errados.", email };
    return { erro: "Não foi possível entrar. Tenta outra vez.", email };
  }
  const { data: admin } = await supabase
    .from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!admin) {
    await supabase.auth.signOut({ scope: "local" });
    return { erro: "Esta conta não tem acesso à gestão.", email };
  }
  redirect("/gestao");
}

export async function sair() {
  const supabase = await clienteServidor();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/gestao/entrar");
}

export async function pedirRecuperacao(_: EstadoFormulario, f: FormData): Promise<EstadoFormulario> {
  const email = texto(f, "email").trim();
  if (!email) return { erro: "Escreve o teu email." };
  const supabase = await clienteServidor();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/gestao/nova-palavra-passe`,
  });
  if (error?.status === 429) return { erro: "Já pediste há pouco. Espera uns minutos e tenta outra vez.", email };
  if (error) {
    console.error("Recuperação da palavra-passe:", error.code, error.message);
    return { erro: "Não foi possível enviar o email. Tenta mais tarde.", email };
  }
  // Não diz se a conta existe.
  return { mensagem: `Se ${email} tiver acesso, recebe um email com o link. Vê também o spam.` };
}

export async function mudarPalavraPasse(antes: EstadoFormulario, f: FormData): Promise<EstadoFormulario> {
  const password = texto(f, "password");
  const verificado = antes.verificado;
  if (password.length < 10) return { erro: "Usa pelo menos 10 caracteres.", verificado };
  if (password !== texto(f, "repetir")) return { erro: "As duas palavras-passe não são iguais.", verificado };

  const supabase = await clienteServidor();
  // O link só é gasto aqui, e não ao abrir a página: há programas de email que
  // abrem os links sozinhos para os analisar.
  if (!verificado) {
    const { error } = await supabase.auth.verifyOtp({ type: "recovery", token_hash: texto(f, "token") });
    if (error) return { erro: "Este link já não é válido. Pede um novo." };
  }
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return {
      verificado: true,
      erro: error.code === "same_password"
        ? "Escolhe uma palavra-passe diferente da anterior."
        : error.code === "weak_password"
          ? "Esta palavra-passe é fraca. Escolhe outra."
          : "Não foi possível mudar a palavra-passe. Tenta outra vez.",
    };
  }
  // Fecha as sessões noutros aparelhos.
  await supabase.auth.signOut({ scope: "others" });
  const { acesso } = await verAcesso();
  redirect(acesso === "admin" ? "/gestao" : "/gestao/entrar");
}
