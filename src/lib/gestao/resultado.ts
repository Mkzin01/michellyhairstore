export type Resultado = { ok: true; mensagem?: string } | { ok: false; erro: string };

type ErroPostgres = { code?: string; message: string };

/** P0001 são mensagens nossas, escritas para pessoas. As outras não se mostram. */
export function explicar(erro: ErroPostgres): string {
  if (erro.code === "P0001") return erro.message;
  if (erro.message.includes("produtos_visivel_com_preco")) {
    return "Põe um preço antes de mostrar este produto na loja.";
  }
  if (erro.message.includes("produtos_promo_menor")) {
    return "O preço em promoção tem de ser mais baixo do que o preço normal.";
  }
  if (erro.code === "42501") return "Esta conta não tem permissão para fazer isto.";
  console.error("Erro da base de dados:", erro.code, erro.message);
  return "Não foi possível guardar. Verifica a ligação e tenta outra vez.";
}
