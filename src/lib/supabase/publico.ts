import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import { supabaseChave, supabaseUrl } from "../ambiente";
import { CAMPOS_CARTAO, paraLoja, type LinhaProduto } from "../produtos";

/** Cliente sem sessão: vê exatamente o que o público pode ver. */
const publico = () =>
  createClient(supabaseUrl, supabaseChave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

export const listarProdutosLoja = cache(async () => {
  const { data, error } = await publico()
    .from("produtos")
    .select(CAMPOS_CARTAO)
    .eq("ativo", true)
    .order("criado", { ascending: false })
    .returns<LinhaProduto[]>();
  if (error) throw new Error(`Não foi possível ler os produtos: ${error.message}`);
  return data.map((p) => paraLoja(p, supabaseUrl));
});

export const obterProdutoLoja = cache(async (slug: string) => {
  const { data, error } = await publico()
    .from("produtos")
    .select(`${CAMPOS_CARTAO}, descricao, modo_uso`)
    .eq("ativo", true)
    .eq("slug", slug)
    .maybeSingle<LinhaProduto>();
  if (error) throw new Error(`Não foi possível ler o produto: ${error.message}`);
  if (!data) return null;
  return {
    ...paraLoja(data, supabaseUrl),
    descricao: data.descricao,
    modoUso: data.modo_uso,
  };
});
