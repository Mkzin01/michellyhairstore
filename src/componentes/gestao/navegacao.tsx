"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGINAS = [["/gestao", "Resumo"], ["/gestao/produtos", "Produtos"], ["/gestao/pedidos", "Pedidos"]] as const;

export function Navegacao() {
  const caminho = usePathname();
  return (
    <nav aria-label="Gestão"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-linha bg-papel pb-[env(safe-area-inset-bottom)] sm:static sm:border-0 sm:pb-0">
      <ul className="grid grid-cols-3 sm:flex sm:gap-2">
        {PAGINAS.map(([href, nome]) => {
          const aqui = href === "/gestao" ? caminho === href : caminho.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={aqui ? "page" : undefined}
                className={`flex min-h-14 items-center justify-center border-t-2 px-4 text-sm font-medium sm:min-h-16 sm:border-t-0 sm:border-b-2 ${aqui ? "border-tinta" : "border-transparent text-cinza"}`}>
                {nome}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
