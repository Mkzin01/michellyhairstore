import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EcraAcesso } from "@/componentes/gestao/ecra-acesso";
import { FormularioEntrar } from "@/componentes/gestao/formularios-acesso";
import { verAcesso } from "@/lib/gestao/acesso";

export const metadata: Metadata = { title: "Entrar" };

export default async function Entrar() {
  const { acesso } = await verAcesso();
  if (acesso === "admin") redirect("/gestao");
  return <EcraAcesso titulo="Gestão da loja"><FormularioEntrar /></EcraAcesso>;
}
