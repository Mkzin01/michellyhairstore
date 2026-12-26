import Link from "next/link";
import { Avisos } from "@/componentes/gestao/avisos";
import { Navegacao } from "@/componentes/gestao/navegacao";
import { exigirAdmin } from "@/lib/gestao/acesso";
import { sair } from "@/lib/gestao/sessao";

export default async function LayoutPainel({ children }: { children: React.ReactNode }) {
  await exigirAdmin();
  return (
    <div className="min-h-dvh pb-24 sm:pb-12">
      <header className="border-b border-linha">
        <div className="contentor flex min-h-14 max-w-4xl items-center gap-4">
          <p className="font-semibold sm:hidden">Michelly Store</p>
          <Navegacao />
          <div className="ml-auto flex items-center text-sm">
            <Link href="/" className="inline-flex min-h-12 items-center px-3 underline-offset-4 hover:underline">Ver loja</Link>
            <form action={sair}><button className="-mr-3 min-h-12 px-3 underline-offset-4 hover:underline">Sair</button></form>
          </div>
        </div>
      </header>
      <main className="contentor max-w-4xl pt-6">{children}</main>
      <Avisos />
    </div>
  );
}
