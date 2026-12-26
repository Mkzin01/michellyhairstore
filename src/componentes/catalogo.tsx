"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useFiltros } from "@/lib/filtros";
import { ordenar, TIPOS, type ProdutoLoja } from "@/lib/produtos";
import { corresponde } from "@/lib/texto";
import { BotaoAdicionar } from "./botao-adicionar";
import { Estrelas } from "./estrelas";
import { Etiquetas, Preco } from "./etiquetas";
import { Foto } from "./foto";

/** Botão pequeno por cima de um select invisível com letra de 16px: com letra
 *  mais pequena, o iPhone fazia zoom ao tocar. */
function Filtro({ rotulo, valor, opcoes, mudar }: {
  rotulo: string; valor: string; opcoes: readonly (readonly [string, string])[]; mudar: (v: string) => void;
}) {
  return (
    <span className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-cinza/50 px-3.5 text-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-tinta">
      <span aria-hidden>{opcoes.find(([v]) => v === valor)?.[1] ?? valor}</span>
      <svg viewBox="0 0 12 8" className="w-2.5" fill="none" stroke="currentColor" strokeWidth="1.6"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false"><path d="M1 1.5l5 5 5-5" /></svg>
      <select className="absolute inset-x-0 -inset-y-1 appearance-none text-base opacity-0" value={valor}
        aria-label={rotulo} onChange={(e) => mudar(e.target.value)}>
        {opcoes.map(([v, nome]) => <option key={v} value={v}>{nome}</option>)}
      </select>
    </span>
  );
}

const ORDENS = [["destaque", "Em destaque"], ["preco-asc", "Preço mais baixo"], ["preco-desc", "Preço mais alto"]] as const;

export function Catalogo({ produtos }: { produtos: ProdutoLoja[] }) {
  const { pesquisa, tipo, ordem, mudar, limpar } = useFiltros();
  const tipos = TIPOS.filter((t) => produtos.some((p) => p.tipo === t));
  const visiveis = useMemo(() => ordenar(
    produtos.filter((p) =>
      (!tipo || p.tipo === tipo)
      && corresponde(pesquisa, [p.nome, p.linha, p.tipo, p.volume, p.indicado])),
    ordem), [produtos, pesquisa, tipo, ordem]);

  if (!produtos.length) {
    return (
      <p className="border-y border-linha py-16 text-center text-cinza">
        Ainda não há produtos na loja. Volta em breve.
      </p>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Filtro rotulo="Filtrar por tipo" valor={tipo} mudar={(v) => mudar("tipo", v)}
          opcoes={[["", "Todos os tipos"], ...tipos.map((t) => [t, t] as const)]} />
        <Filtro rotulo="Ordenar" valor={ordem} opcoes={ORDENS}
          mudar={(v) => mudar("ordem", v === "destaque" ? "" : v)} />
        <p className="ml-auto text-sm text-cinza" role="status">
          {visiveis.length} {visiveis.length === 1 ? "produto" : "produtos"}
        </p>
      </div>

      {visiveis.length === 0 ? (
        <div className="mt-3 border-y border-linha py-14 text-center">
          <p>Não encontrámos nenhum produto com estes filtros.</p>
          <button type="button" className="botao-claro mt-4" onClick={limpar}>Limpar filtros</button>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
          {visiveis.map((p, i) => (
            <li key={p.id} className="flex flex-col">
              <Link href={`/produto/${p.slug}`} className="group flex flex-1 flex-col">
                <span className="relative block aspect-[4/5] overflow-hidden rounded-3xl bg-nevoa">
                  <span className={`absolute inset-0 transition-transform duration-500 group-hover:scale-104 ${p.stock === 0 ? "opacity-50" : ""}`}>
                    <Foto src={p.foto} alt="" prioridade={i < 2}
                      sizes="(min-width: 1152px) 270px, (min-width: 1024px) 25vw, 50vw" />
                  </span>
                  <span className="absolute top-3 left-3 flex flex-wrap gap-1"><Etiquetas produto={p} /></span>
                </span>
                {p.linha && <span className="mt-3 text-xs text-cinza">{p.linha}</span>}
                <span className={`${p.linha ? "mt-0.5" : "mt-3"} text-sm leading-snug font-medium underline-offset-4 group-hover:underline sm:text-base`}>
                  {p.nome}
                </span>
                {p.volume && <span className="mt-0.5 text-sm text-cinza">{p.volume}</span>}
                {p.avaliacao !== null && <span className="mt-1.5"><Estrelas nota={p.avaliacao} /></span>}
              </Link>
              <div className="mt-2 mb-3"><Preco produto={p} /></div>
              {p.stock > 0
                ? <BotaoAdicionar produto={p} />
                : <Link href={`/produto/${p.slug}`} className="botao-claro w-full px-2">Avisa-me</Link>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
