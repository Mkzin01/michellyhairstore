"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { totalDe } from "@/lib/pedido";
import { formatarPreco } from "@/lib/precos";
import { useSaco } from "@/lib/saco";

const contar = (itens: { quantidade: number }[]) => itens.reduce((n, i) => n + i.quantidade, 0);

export function LigacaoSaco() {
  const n = contar(useSaco());
  return (
    <Link href="/saco" className="-mr-2 flex min-h-12 items-center gap-1.5 px-2 text-sm font-medium"
      aria-label={`Saco, ${n} ${n === 1 ? "produto" : "produtos"}`}>
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
        <path d="M5 8h14l1 13H4L5 8zM8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" />
      </svg>
      {/* Nos ecrãs mais estreitos não cabe: fica só o ícone. */}
      <span className="max-[22rem]:hidden">Saco</span>
      <span className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs tabular-nums ${n ? "bg-tinta text-papel" : "bg-nevoa text-cinza"}`}>
        {n}
      </span>
    </Link>
  );
}

/** Barra fixa no telemóvel, para chegar ao saco sem subir a página. */
export function BarraSaco() {
  const itens = useSaco();
  const caminho = usePathname();
  if (!itens.length || caminho === "/saco") return null;
  const n = contar(itens);
  return (
    <div className="sticky bottom-0 z-20 rounded-t-3xl border-t border-linha bg-papel px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
      <Link href="/saco" className="botao w-full justify-between">
        <span>Ver saco ({n})</span>
        <span className="tabular-nums">{formatarPreco(totalDe(itens))}</span>
      </Link>
    </div>
  );
}
