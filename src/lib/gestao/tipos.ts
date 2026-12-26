export const ESTADOS = {
  pendente: "Por confirmar",
  confirmado: "Reservado",
  levantado: "Levantado",
  cancelado: "Cancelado",
} as const;
export type Estado = keyof typeof ESTADOS;
export const eEstado = (v: unknown): v is Estado => typeof v === "string" && Object.hasOwn(ESTADOS, v);

export type Pedido = {
  id: string;
  codigo: string;
  cliente: string;
  nota: string;
  itens: { produto_id: string; nome: string; linha: string; volume: string; preco: number; quantidade: number; subtotal: number }[];
  total: number;
  total_mensagem: number | null;
  estado: Estado;
  criado: string;
};

export const FILTROS = {
  venda: "À venda",
  baixo: "Stock baixo",
  esgotados: "Esgotados",
  escondidos: "Escondidos",
} as const;
export type Filtro = keyof typeof FILTROS;
export const eFiltro = (v: unknown): v is Filtro => typeof v === "string" && Object.hasOwn(FILTROS, v);

/** A mesma regra serve o resumo e a lista, para os números baterem certo. */
export function passaFiltro(p: { ativo: boolean; stock: number; minimo: number }, f: Filtro) {
  switch (f) {
    case "venda": return p.ativo && p.stock > 0;
    case "baixo": return p.ativo && p.stock > 0 && p.stock <= p.minimo;
    case "esgotados": return p.ativo && p.stock === 0;
    case "escondidos": return !p.ativo;
  }
}
