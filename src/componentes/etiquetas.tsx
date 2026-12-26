import { formatarPreco } from "@/lib/precos";
import type { ProdutoLoja } from "@/lib/produtos";

export function Etiquetas({ produto: p }: { produto: ProdutoLoja }) {
  const base = "rounded-full px-2.5 py-1.5 text-xs font-medium leading-none";
  if (p.stock === 0) return <span className={`${base} bg-papel text-cinza ring-1 ring-linha`}>Esgotado</span>;
  return (
    <>
      {p.precoAntigo !== null && <span className={`${base} bg-tinta text-papel`}>Promoção</span>}
      {p.stock <= p.minimo && (
        <span className={`${base} bg-papel text-tinta ring-1 ring-tinta`}>
          {p.stock === 1 ? "Última unidade" : `Últimas ${p.stock}`}
        </span>
      )}
    </>
  );
}

export function Preco({ produto: p, grande = false }: { produto: ProdutoLoja; grande?: boolean }) {
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 tabular-nums ${grande ? "text-2xl" : "text-base"}`}>
      <span className="font-semibold">
        {p.precoAntigo !== null && <span className="sr-only">Preço em promoção: </span>}
        {formatarPreco(p.preco)}
      </span>
      {p.precoAntigo !== null && (
        <s className={`text-cinza ${grande ? "text-base" : "text-sm"}`}>
          <span className="sr-only">Preço antigo: </span>{formatarPreco(p.precoAntigo)}
        </s>
      )}
    </p>
  );
}
