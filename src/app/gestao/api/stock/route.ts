import { revalidatePath } from "next/cache";
import { verAcesso } from "@/lib/gestao/acesso";
import { explicar } from "@/lib/gestao/resultado";

/**
 * Acerto de stock. É uma rota e não uma server action para a lista não ser
 * recarregada a cada toque: um produto deixaria de estar "esgotado" e fugia
 * do ecrã a meio dos toques no +.
 */
export async function POST(pedido: Request) {
  const responder = (corpo: object, status = 200) =>
    Response.json(corpo, { status, headers: { "Cache-Control": "no-store" } });

  // Só aceita JSON vindo da própria gestão.
  if ((pedido.headers.get("sec-fetch-site") ?? "same-origin") !== "same-origin") {
    return responder({ erro: "Pedido recusado." }, 403);
  }
  if (!pedido.headers.get("content-type")?.startsWith("application/json")) {
    return responder({ erro: "Pedido inválido." }, 415);
  }
  const { acesso, supabase } = await verAcesso();
  if (acesso !== "admin") return responder({ erro: "A sessão terminou. Entra outra vez." }, 401);

  const corpo = (await pedido.json().catch(() => null)) as Record<string, unknown> | null;
  if (typeof corpo?.id !== "string") return responder({ erro: "Pedido inválido." }, 400);
  const inteiro = (v: unknown): v is number => Number.isInteger(v);

  const r = inteiro(corpo.delta)
    ? await supabase.rpc("ajustar_stock", { p_id: corpo.id, p_delta: corpo.delta })
    : inteiro(corpo.novo) && inteiro(corpo.esperado)
      ? await supabase.rpc("definir_stock", { p_id: corpo.id, p_esperado: corpo.esperado, p_novo: corpo.novo })
      : null;
  if (!r) return responder({ erro: "Pedido inválido." }, 400);
  if (r.error) {
    const { data } = await supabase.from("produtos").select("stock").eq("id", corpo.id).maybeSingle();
    return responder({ erro: explicar(r.error), stock: data?.stock as number | undefined }, 409);
  }
  revalidatePath("/", "layout");
  return responder({ stock: r.data as number });
}
