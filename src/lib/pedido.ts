import { formatarPreco } from "./precos";
import { nomeCompleto } from "./produtos";

// Sem 0, O, 1 e I, que se confundem ao ler.
const LETRAS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export type ItemMensagem = { nome: string; volume: string; preco: number; quantidade: number };

/** Código curto do pedido, por exemplo MH-7KD2P. É criado no browser para o
 *  WhatsApp poder abrir de imediato, mesmo que o registo falhe. */
export function gerarCodigo(): string {
  let codigo = "";
  while (codigo.length < 5) {
    // 32 símbolos: cada valor de 5 bits tem a mesma probabilidade.
    codigo += LETRAS[crypto.getRandomValues(new Uint8Array(1))[0]! & 31];
  }
  return `MH-${codigo}`;
}

export function totalDe(itens: { preco: number; quantidade: number }[]): number {
  return itens.reduce((soma, i) => soma + i.preco * i.quantidade, 0);
}

export function limparNome(nome: string) {
  return nome.replace(/\s+/g, " ").trim();
}

export function mensagemPedido(p: {
  codigo: string; itens: ItemMensagem[]; nome: string; nota: string;
}): string {
  const nota = p.nota.trim();
  return [
    "Olá Michelly! Quero fazer este pedido na loja:",
    "",
    `*Pedido ${p.codigo}*`,
    ...p.itens.map((i) =>
      `• ${i.quantidade}x ${nomeCompleto(i)} - ${formatarPreco(i.preco * i.quantidade)}`),
    "",
    `*Total: ${formatarPreco(totalDe(p.itens))}*`,
    "Levantamento no salão",
    `Nome: ${limparNome(p.nome)}`,
    ...(nota ? [`Nota: ${nota}`] : []),
  ].join("\n").replaceAll("\u00a0", " ");
}
