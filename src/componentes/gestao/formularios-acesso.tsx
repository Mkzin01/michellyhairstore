"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  entrar, mudarPalavraPasse, pedirRecuperacao, type EstadoFormulario,
} from "@/lib/gestao/sessao";

const Erro = ({ texto }: { texto?: string }) => (
  <p role="alert" className="text-sm text-erro empty:hidden">{texto}</p>
);
const ligacao = "inline-flex min-h-12 items-center text-sm underline underline-offset-4";

export function FormularioEntrar() {
  const [estado, acao, aEnviar] = useActionState<EstadoFormulario, FormData>(entrar, {});
  return (
    <form action={acao} className="space-y-4">
      <label className="block font-medium">Email
        <input name="email" type="email" className="campo mt-1.5 font-normal" autoComplete="username"
          defaultValue={estado.email} key={estado.email} required />
      </label>
      <label className="block font-medium">Palavra-passe
        <input name="password" type="password" className="campo mt-1.5 font-normal" autoComplete="current-password" required />
      </label>
      <Erro texto={estado.erro} />
      <button className="botao w-full" disabled={aEnviar}>{aEnviar ? "A entrar…" : "Entrar"}</button>
      <Link href="/gestao/recuperar" className={ligacao}>Esqueci-me da palavra-passe</Link>
    </form>
  );
}

export function FormularioRecuperar() {
  const [estado, acao, aEnviar] = useActionState<EstadoFormulario, FormData>(pedirRecuperacao, {});
  if (estado.mensagem) {
    return (
      <>
        <p role="status" className="border-l-4 border-tinta bg-nevoa p-4">{estado.mensagem}</p>
        <Link href="/gestao/entrar" className={ligacao}>Voltar ao início de sessão</Link>
      </>
    );
  }
  return (
    <form action={acao} className="space-y-4">
      <label className="block font-medium">Email
        <input name="email" type="email" className="campo mt-1.5 font-normal" autoComplete="username"
          defaultValue={estado.email} key={estado.email} required />
      </label>
      <Erro texto={estado.erro} />
      <button className="botao w-full" disabled={aEnviar}>{aEnviar ? "A enviar…" : "Enviar link por email"}</button>
      <Link href="/gestao/entrar" className={ligacao}>Voltar</Link>
    </form>
  );
}

export function FormularioNovaPalavraPasse({ token }: { token: string }) {
  const [estado, acao, aEnviar] = useActionState<EstadoFormulario, FormData>(mudarPalavraPasse, {});
  return (
    <form action={acao} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <label className="block font-medium">Nova palavra-passe
        <input name="password" type="password" minLength={10} className="campo mt-1.5 font-normal" autoComplete="new-password" required />
        <span className="mt-1 block text-sm font-normal text-cinza">Pelo menos 10 caracteres.</span>
      </label>
      <label className="block font-medium">Repete a palavra-passe
        <input name="repetir" type="password" minLength={10} className="campo mt-1.5 font-normal" autoComplete="new-password" required />
      </label>
      <Erro texto={estado.erro} />
      <button className="botao w-full" disabled={aEnviar}>{aEnviar ? "A guardar…" : "Guardar e entrar"}</button>
      <Link href="/gestao/recuperar" className={ligacao}>Pedir um novo link</Link>
    </form>
  );
}
