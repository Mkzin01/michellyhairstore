"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ordenar, TIPOS, type Ordem, type ProdutoLoja } from "@/lib/produtos";
import { corresponde } from "@/lib/texto";
import { BotaoAdicionar } from "./botao-adicionar";
import { Estrelas } from "./estrelas";
import { Etiquetas, Preco } from "./etiquetas";
import { Foto } from "./foto";

const MUDOU = "mh-filtros";
const subscrever = (f: () => void) => {
  window.addEventListener("popstate", f);
  window.addEventListener(MUDOU, f);
  return () => {
    window.removeEventListener("popstate", f);
    window.removeEventListener(MUDOU, f);
  };
};

/** Os filtros vivem no endereço: voltar atrás de um produto mantém-nos. */
function useFiltros() {
  const texto = useSyncExternalStore(subscrever, () => window.location.search, () => "");
  const p = new URLSearchParams(texto);
  const mudar = (chave: string, valor: string) => {
    const novo = new URLSearchParams(window.location.search);
    if (valor) novo.set(chave, valor); else novo.delete(chave);
    const s = novo.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${s ? `?${s}` : ""}`);
    window.dispatchEvent(new Event(MUDOU));
  };
  const limpar = () => {
    window.history.replaceState(null, "", window.location.pathname);
    window.dispatchEvent(new Event(MUDOU));
  };
  const ordem = p.get("ordem");
  return {
    pesquisa: p.get("q") ?? "",
    tipo: p.get("tipo") ?? "",
    ordem: (ordem === "preco-asc" || ordem === "preco-desc" ? ordem : "destaque") as Ordem,
    mudar, limpar,
  };
}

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
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_12rem_13rem]" role="search">
        <input type="search" className="campo col-span-2 sm:col-span-1" value={pesquisa}
          onChange={(e) => mudar("q", e.target.value)} placeholder="Procurar produto"
          aria-label="Procurar produto" autoComplete="off" enterKeyHint="search" />
        <select className="campo" value={tipo} onChange={(e) => mudar("tipo", e.target.value)}
          aria-label="Filtrar por tipo">
          <option value="">Todos os tipos</option>
          {tipos.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select className="campo" value={ordem} aria-label="Ordenar"
          onChange={(e) => mudar("ordem", e.target.value === "destaque" ? "" : e.target.value)}>
          <option value="destaque">Em destaque</option>
          <option value="preco-asc">Preço mais baixo</option>
          <option value="preco-desc">Preço mais alto</option>
        </select>
      </div>
      <p className="mt-3 text-sm text-cinza" role="status">
        {visiveis.length} {visiveis.length === 1 ? "produto" : "produtos"}
      </p>

      {visiveis.length === 0 ? (
        <div className="mt-3 border-y border-linha py-14 text-center">
          <p>Não encontrámos nenhum produto com estes filtros.</p>
          <button type="button" className="botao-claro mt-4" onClick={limpar}>Limpar filtros</button>
        </div>
      ) : (
        <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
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
