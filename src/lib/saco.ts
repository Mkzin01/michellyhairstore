"use client";

import { useSyncExternalStore } from "react";
import { verificarProdutos } from "./api-loja";
import { formatarPreco } from "./precos";
import { maximoPedido, nomeCompleto, type ProdutoLoja } from "./produtos";

export type ItemSaco = Pick<
  ProdutoLoja, "id" | "slug" | "nome" | "linha" | "volume" | "preco" | "stock" | "foto"
> & { quantidade: number };

/** Pedido já aberto no WhatsApp, à espera que a cliente carregue em enviar. */
export type PedidoAberto = {
  codigo: string;
  link: string;
  registo: "a-registar" | "registado" | "falhou";
  motivo: string | null;
  criado: number;
};

/** Valor guardado no browser, partilhado por todos os componentes e separadores. */
function criarLoja<T>(chave: string, vazio: T, valido: (v: unknown) => v is T) {
  let texto: string | null | undefined;
  let valor = vazio;
  const ouvintes = new Set<() => void>();
  let memoria: string | null = null; // navegação privada sem localStorage

  const lerTexto = () => {
    try { return localStorage.getItem(chave); } catch { return memoria; }
  };
  const ler = (): T => {
    const novo = lerTexto();
    if (novo !== texto) {
      texto = novo;
      valor = vazio;
      try {
        const dados: unknown = novo ? JSON.parse(novo) : null;
        if (valido(dados)) valor = dados;
      } catch { /* dados estragados: começa vazio */ }
    }
    return valor;
  };
  return {
    ler,
    escrever(novo: T) {
      memoria = JSON.stringify(novo);
      try { localStorage.setItem(chave, memoria); } catch { /* fica em memória */ }
      ouvintes.forEach((f) => f());
    },
    subscrever(f: () => void) {
      ouvintes.add(f);
      const externo = (e: StorageEvent) => { if (e.key === chave || e.key === null) f(); };
      window.addEventListener("storage", externo);
      return () => { ouvintes.delete(f); window.removeEventListener("storage", externo); };
    },
    vazio: () => vazio,
  };
}

const VAZIO: ItemSaco[] = [];
const loja = criarLoja<ItemSaco[]>("mh-saco", VAZIO, (v): v is ItemSaco[] =>
  Array.isArray(v) && v.every((i) =>
    i && typeof i.id === "string" && typeof i.nome === "string" && typeof i.slug === "string"
    && typeof i.volume === "string" && Number.isInteger(i.preco) && Number.isInteger(i.stock)
    && Number.isInteger(i.quantidade) && i.quantidade > 0));

const aberto = criarLoja<PedidoAberto | null>("mh-pedido", null, (v): v is PedidoAberto => {
  const p = v as PedidoAberto | null;
  return !!p && typeof p.codigo === "string" && typeof p.link === "string"
    && p.link.startsWith("https://wa.me/") && Date.now() - p.criado < 24 * 60 * 60 * 1000;
});

export const useSaco = () => useSyncExternalStore(loja.subscrever, loja.ler, loja.vazio);
export const usePedidoAberto = () =>
  useSyncExternalStore(aberto.subscrever, aberto.ler, aberto.vazio);
export const lerPedidoAberto = aberto.ler;
export const fecharPedidoAberto = () => aberto.escrever(null);

export function guardarPedidoAberto(p: Omit<PedidoAberto, "criado">) {
  const antes = aberto.ler();
  aberto.escrever({ ...p, criado: antes?.codigo === p.codigo ? antes.criado : Date.now() });
}

export function adicionar(p: ProdutoLoja) {
  const itens = loja.ler();
  const atual = itens.find((i) => i.id === p.id);
  const quantidade = Math.min((atual?.quantidade ?? 0) + 1, maximoPedido(p.stock));
  if (quantidade < 1) return;
  const novo: ItemSaco = {
    id: p.id, slug: p.slug, nome: p.nome, linha: p.linha, volume: p.volume,
    preco: p.preco, stock: p.stock, foto: p.foto, quantidade,
  };
  aberto.escrever(null); // o saco mudou: a mensagem antiga já não serve
  loja.escrever(atual ? itens.map((i) => (i.id === p.id ? novo : i)) : [...itens, novo]);
}

export function mudarQuantidade(id: string, quantidade: number) {
  loja.escrever(loja.ler().flatMap((i) => {
    if (i.id !== id) return [i];
    const nova = Math.min(quantidade, maximoPedido(i.stock));
    return nova < 1 ? [] : [{ ...i, quantidade: nova }];
  }));
}

export const esvaziar = () => loja.escrever(VAZIO);

/** Volta a ver preços e stock. Devolve o que mudou, para avisar a cliente. */
export async function verificarSaco(): Promise<string[]> {
  const ids = loja.ler().map((i) => i.id);
  if (!ids.length) return [];
  const atuais = new Map((await verificarProdutos(ids)).map((p) => [p.id, p]));
  const avisos: string[] = [];
  // Relê o saco: a cliente pode tê-lo mudado durante a verificação.
  const itens = loja.ler().flatMap((i): ItemSaco[] => {
    if (!ids.includes(i.id)) return [i];
    const p = atuais.get(i.id);
    const nome = nomeCompleto(i);
    if (!p) { avisos.push(`${nome} já não está disponível e saiu do saco.`); return []; }
    if (p.stock === 0) { avisos.push(`${nome} esgotou e saiu do saco.`); return []; }
    if (p.preco !== i.preco) {
      avisos.push(`O preço de ${nome} mudou de ${formatarPreco(i.preco)} para ${formatarPreco(p.preco)}.`);
    }
    const quantidade = Math.min(i.quantidade, maximoPedido(p.stock));
    if (quantidade < i.quantidade) {
      avisos.push(`Só há ${p.stock} de ${nome}. Acertámos a quantidade.`);
    }
    return [{ id: p.id, slug: p.slug, nome: p.nome, linha: p.linha, volume: p.volume,
      preco: p.preco, stock: p.stock, foto: p.foto, quantidade }];
  });
  if (JSON.stringify(itens) !== JSON.stringify(loja.ler())) loja.escrever(itens);
  return avisos;
}
