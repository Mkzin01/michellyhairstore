import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormularioProduto } from "@/componentes/gestao/formulario-produto";
import { supabaseUrl } from "@/lib/ambiente";
import { exigirAdmin } from "@/lib/gestao/acesso";
import { urlFoto, type LinhaProduto } from "@/lib/produtos";

export const metadata: Metadata = { title: "Editar produto" };

export default async function EditarProduto({ params }: PageProps<"/gestao/produtos/[id]">) {
  const supabase = await exigirAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data, error } = await supabase.from("produtos").select().eq("id", id).maybeSingle<LinhaProduto>();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  return <FormularioProduto produto={data} foto={urlFoto(supabaseUrl, data.foto)} />;
}
