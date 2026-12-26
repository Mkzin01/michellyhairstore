/** No código, os preços são sempre cêntimos inteiros. Na base de dados, numeric. */

export function paraCentimos(valor: number | string): number {
  return Math.round(Number(valor) * 100);
}

/** 2990 -> "29.90", o formato que o Postgres recebe como numeric. */
export function paraNumeric(centimos: number): string {
  return `${Math.floor(centimos / 100)}.${String(centimos % 100).padStart(2, "0")}`;
}

/** 2990 -> "29,90" */
export function paraTexto(centimos: number): string {
  return paraNumeric(centimos).replace(".", ",");
}

/** 2990 -> "29,90 €" (com espaço que não parte a linha). */
export function formatarPreco(centimos: number): string {
  return `${paraTexto(centimos)}\u00a0€`;
}

/**
 * Lê um preço escrito à portuguesa: "29,90", "29.90", "1.299,00", "29 €".
 * Devolve null se estiver vazio e undefined se não for um preço válido.
 */
export function lerPreco(texto: string): number | null | undefined {
  const limpo = texto.replace(/[\s€]/g, "");
  if (!limpo) return null;
  const milhares = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(limpo);
  const normal = milhares ? limpo.replaceAll(".", "") : limpo;
  const partes = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(normal);
  if (!partes) return undefined;
  const centimos = Number(partes[1]) * 100 + Number((partes[2] ?? "").padEnd(2, "0"));
  return centimos > 0 ? centimos : undefined;
}
