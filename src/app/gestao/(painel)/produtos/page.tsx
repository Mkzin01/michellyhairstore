import type { Metadata } from "next";
import Link from "next/link";
import { BotaoMostrar } from "@/componentes/gestao/botao-mostrar";
import { Filtros } from "@/componentes/gestao/filtros";
import { StockBotoes } from "@/componentes/gestao/stock-botoes";
import { Foto } from "@/componentes/foto";
import { supabaseUrl } from "@/lib/ambiente";
import { exigirAdmin } from "@/lib/gestao/acesso";
import { eFiltro, FILTROS, passaFiltro } from "@/lib/gestao/tipos";
import { formatarPreco, paraCentimos } from "@/lib/precos";
import { nomeCompleto, TIPOS, urlFoto, type LinhaProduto } from "@/lib/produtos";
import { corresponde } from "@/lib/texto";

export const metadata: Metadata = { title: "Produtos" };

export default async function Produtos({ searchParams }: PageProps<"/gestao/produtos">) {
  const supabase = await exigirAdmin();
  const { q, filtro: f, tipo: t } = await searchParams;
  const pesquisa = typeof q === "string" ? q : "";
  const filtro = eFiltro(f) ? f : null;
  const tipo = TIPOS.find((x) => x === t) ?? "";

  const { data, error } = await supabase.from("produtos")
    .select("id, nome, linha, tipo, volume, preco, preco_promo, stock, minimo, foto, destaque, ativo")
    .order("nome").returns<LinhaProduto[]>();
  if (error) throw new Error(error.message);
  const produtos = data.filter((p) =>
    (!filtro || passaFiltro(p, filtro)) && (!tipo || p.tipo === tipo)
    && corresponde(pesquisa, [p.nome, p.linha, p.tipo, p.volume]));

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Produtos</h1>
        <Link href="/gestao/produtos/novo" className="botao">Novo produto</Link>
      </div>
      <Filtros pesquisa={pesquisa} exemplo="Procurar produto" campos={[
        { nome: "filtro", rotulo: "Filtrar por estado", valor: filtro ?? "", opcoes: [["", "Todos"], ...Object.entries(FILTROS)] },
        { nome: "tipo", rotulo: "Filtrar por tipo", valor: tipo, opcoes: [["", "Todos os tipos"], ...TIPOS.map((x): [string, string] => [x, x])] },
      ]} />
      <p className="mt-3 text-sm text-cinza" role="status">{produtos.length} {produtos.length === 1 ? "produto" : "produtos"}</p>
      {!produtos.length && (
        <p className="mt-3 border-y border-linha py-12 text-center text-cinza">
          {data.length ? "Nenhum produto com estes filtros." : "Ainda não há produtos. Cria o primeiro em “Novo produto”."}
        </p>
      )}
      <ul className="mt-3 border-t border-linha empty:hidden">
        {produtos.map((p) => {
          const nome = nomeCompleto(p);
          const preco = p.preco_promo ?? p.preco;
          return (
            <li key={p.id} className="border-b border-linha py-4 sm:flex sm:items-center sm:gap-4">
              <Link href={`/gestao/produtos/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                <span className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-nevoa [&>span]:text-xl">
                  <Foto src={urlFoto(supabaseUrl, p.foto)} alt="" sizes="64px" />
                </span>
                <span className="min-w-0">
                  <span className="block font-medium break-words underline-offset-4 hover:underline">{nome}</span>
                  <span className="block text-sm text-cinza">
                    {preco === null ? "Sem preço" : formatarPreco(paraCentimos(preco))}
                    {p.preco_promo !== null && ", em promoção"}
                    {!p.ativo && <strong className="font-medium text-tinta">, escondido</strong>}
                  </span>
                  {p.ativo && p.stock <= p.minimo && (
                    <span className="block text-sm font-medium text-erro">{p.stock === 0 ? "Esgotado" : "Stock baixo"}</span>
                  )}
                </span>
              </Link>
              <div className="mt-3 flex items-center justify-between gap-1 sm:mt-0">
                <StockBotoes key={`${p.id}-${p.stock}`} id={p.id} nome={nome} stock={p.stock} />
                <div className="flex">
                  <BotaoMostrar id={p.id} ativo={p.ativo} nome={nome} />
                  <Link href={`/gestao/produtos/${p.id}`} aria-label={`Editar: ${nome}`}
                    className="-mr-3 inline-flex min-h-12 items-center px-3 text-sm underline underline-offset-4">Editar</Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
