import { supabaseChave, supabaseUrl } from "./ambiente";
import { paraNumeric } from "./precos";
import { CAMPOS_CARTAO, paraLoja, type LinhaProduto, type ProdutoLoja } from "./produtos";

/** Chamadas feitas pelo browser da cliente. Só fetch, para a loja ficar leve. */
const cabecalhos = { apikey: supabaseChave, "Content-Type": "application/json" };

export async function verificarProdutos(ids: string[]): Promise<ProdutoLoja[]> {
  const pedido = new URLSearchParams({
    select: CAMPOS_CARTAO.replaceAll(" ", ""),
    id: `in.(${ids.join(",")})`,
    ativo: "is.true",
  });
  const r = await fetch(`${supabaseUrl}/rest/v1/produtos?${pedido}`, {
    headers: cabecalhos, cache: "no-store", signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return ((await r.json()) as LinhaProduto[]).map((p) => paraLoja(p, supabaseUrl));
}

export type Registo = { ok: true } | { ok: false; motivo: string | null };

/** Regista o pedido na gestão. Repetir com o mesmo código é seguro. */
export async function registarPedido(p: {
  codigo: string; nome: string; nota: string; total: number;
  itens: { id: string; quantidade: number }[];
}): Promise<Registo> {
  const corpo = JSON.stringify({
    p_codigo: p.codigo,
    p_cliente: p.nome,
    p_nota: p.nota,
    p_itens: p.itens,
    p_total_mensagem: paraNumeric(p.total),
  });
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    if (tentativa) await new Promise((r) => setTimeout(r, 1500 * tentativa));
    try {
      const r = await fetch(`${supabaseUrl}/rest/v1/rpc/criar_pedido`, {
        method: "POST", headers: cabecalhos, body: corpo,
        keepalive: true, // continua quando o telemóvel muda para o WhatsApp
      });
      if (r.ok) return { ok: true };
      if (r.status < 500) {
        const erro = (await r.json().catch(() => null)) as { code?: string; message?: string } | null;
        return { ok: false, motivo: erro?.code === "P0001" ? (erro.message ?? null) : null };
      }
    } catch {
      // Sem rede: tenta outra vez.
    }
  }
  return { ok: false, motivo: null };
}
