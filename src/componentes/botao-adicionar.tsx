"use client";

import { maximoPedido, nomeCompleto, type ProdutoLoja } from "@/lib/produtos";
import { adicionar, useSaco } from "@/lib/saco";

export function BotaoAdicionar({ produto, largo = false }: { produto: ProdutoLoja; largo?: boolean }) {
  const noSaco = useSaco().find((i) => i.id === produto.id)?.quantidade ?? 0;
  const cheio = noSaco >= maximoPedido(produto.stock);
  return (
    <>
      <button type="button" className={`botao w-full ${largo ? "" : "px-2"}`} disabled={cheio}
        onClick={() => adicionar(produto)}
        aria-label={`${cheio ? "Máximo no saco" : "Adicionar"}: ${nomeCompleto(produto)}`}>
        {cheio ? "Máximo no saco" : largo ? "Adicionar ao saco" : "Adicionar"}
        {noSaco > 0 && !cheio && (
          <span className="rounded-full bg-papel px-2 text-xs leading-5 text-tinta tabular-nums" aria-hidden>{noSaco}</span>
        )}
      </button>
      <span className="sr-only" role="status">
        {noSaco > 0 ? `${noSaco} no saco` : ""}
      </span>
    </>
  );
}
