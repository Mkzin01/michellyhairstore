import { paraCentimos } from "./precos";

export const TIPOS = [
  "Shampoo", "Condicionador", "Máscara", "Leave-in", "Spray", "Sérum", "Óleo", "Kit", "Outro",
] as const;
export type Tipo = (typeof TIPOS)[number];

/** Máximo de unidades de cada produto por pedido (igual ao da função SQL). */
export const MAXIMO_POR_PRODUTO = 10;

/** Linha da tabela tal como a API a devolve. */
export type LinhaProduto = {
  id: string;
  slug: string;
  nome: string;
  linha: string;
  tipo: Tipo;
  volume: string;
  preco: number | null;
  preco_promo: number | null;
  stock: number;
  minimo: number;
  descricao: string;
  indicado: string;
  modo_uso: string;
  foto: string | null;
  destaque: boolean;
  avaliacao: number | null;
  ativo: boolean;
  criado: string;
};

export const CAMPOS_CARTAO =
  "id, slug, nome, linha, tipo, volume, preco, preco_promo, stock, minimo, foto, destaque, indicado, avaliacao";

/** O que a loja mostra num cartão. Preços em cêntimos. */
export type ProdutoLoja = {
  id: string;
  slug: string;
  nome: string;
  linha: string;
  tipo: Tipo;
  volume: string;
  /** Preço a pagar. */
  preco: number;
  /** Preço antigo, só se houver promoção. */
  precoAntigo: number | null;
  stock: number;
  minimo: number;
  foto: string | null;
  destaque: boolean;
  indicado: string;
  /** De 1 a 5, de meia em meia. `null` sem avaliação. */
  avaliacao: number | null;
};

/** Notas que a gestão pode escolher. */
export const NOTAS = [5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1];

export function urlFoto(supabaseUrl: string, foto: string | null) {
  return foto ? `${supabaseUrl}/storage/v1/object/public/produtos/${foto}` : null;
}

export function paraLoja(
  p: Pick<LinhaProduto, "id" | "slug" | "nome" | "linha" | "tipo" | "volume" | "preco"
    | "preco_promo" | "stock" | "minimo" | "foto" | "destaque" | "indicado" | "avaliacao">,
  supabaseUrl: string,
): ProdutoLoja {
  const normal = paraCentimos(p.preco ?? 0);
  return {
    id: p.id, slug: p.slug, nome: p.nome, linha: p.linha, tipo: p.tipo, volume: p.volume,
    preco: p.preco_promo === null ? normal : paraCentimos(p.preco_promo),
    precoAntigo: p.preco_promo === null ? null : normal,
    stock: p.stock, minimo: p.minimo, foto: urlFoto(supabaseUrl, p.foto),
    destaque: p.destaque, indicado: p.indicado, avaliacao: p.avaliacao,
  };
}

export type Ordem = "destaque" | "preco-asc" | "preco-desc";

/** Ordena mantendo sempre os esgotados no fim. `produtos` vem do mais recente. */
export function ordenar(produtos: ProdutoLoja[], ordem: Ordem): ProdutoLoja[] {
  return [...produtos].sort((a, b) => {
    const esgotado = Number(a.stock === 0) - Number(b.stock === 0);
    if (esgotado) return esgotado;
    if (ordem === "preco-asc") return a.preco - b.preco;
    if (ordem === "preco-desc") return b.preco - a.preco;
    return Number(b.destaque) - Number(a.destaque);
  });
}

export function maximoPedido(stock: number) {
  return Math.min(stock, MAXIMO_POR_PRODUTO);
}

/** "Máscara Net 180 g" */
export function nomeCompleto(p: { nome: string; volume: string }) {
  return [p.nome, p.volume].filter(Boolean).join(" ");
}
