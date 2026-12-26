import type { Metadata } from "next";
import { FormularioProduto } from "@/componentes/gestao/formulario-produto";
import { exigirAdmin } from "@/lib/gestao/acesso";

export const metadata: Metadata = { title: "Novo produto" };

export default async function NovoProduto() {
  await exigirAdmin();
  return <FormularioProduto foto={null} />;
}
