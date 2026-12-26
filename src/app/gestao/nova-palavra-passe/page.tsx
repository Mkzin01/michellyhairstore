import type { Metadata } from "next";
import Link from "next/link";
import { EcraAcesso } from "@/componentes/gestao/ecra-acesso";
import { FormularioNovaPalavraPasse } from "@/componentes/gestao/formularios-acesso";

export const metadata: Metadata = { title: "Nova palavra-passe", referrer: "no-referrer" };

export default async function NovaPalavraPasse({ searchParams }: PageProps<"/gestao/nova-palavra-passe">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) {
    return (
      <EcraAcesso titulo="Link incompleto" texto="Abre o link do email outra vez ou pede um novo.">
        <Link href="/gestao/recuperar" className="botao w-full">Pedir um novo link</Link>
      </EcraAcesso>
    );
  }
  return <EcraAcesso titulo="Nova palavra-passe"><FormularioNovaPalavraPasse token={token} /></EcraAcesso>;
}
