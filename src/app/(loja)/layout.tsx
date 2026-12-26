import Link from "next/link";
import { BarraSaco, LigacaoSaco } from "@/componentes/ligacao-saco";
import { Marca } from "@/componentes/marca";
import { Pesquisa } from "@/componentes/pesquisa";
import { linkMapa, linkWhatsApp, salao } from "@/lib/salao";

const LIGACAO = "inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-papel";

export default function LayoutLoja({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#conteudo" className="botao sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">
        Saltar para o conteúdo
      </a>
      <header className="sticky top-0 z-20 border-b border-linha bg-papel">
        <div className="contentor flex flex-wrap items-center">
          <Link href="/" className="mr-auto flex h-14 items-center sm:h-16" aria-label={`${salao.loja}, página inicial`}>
            <Marca className="h-8 w-auto sm:h-11" />
          </Link>
          <Pesquisa />
          <LigacaoSaco />
        </div>
      </header>
      <main id="conteudo" className="flex-1">{children}</main>
      <footer className="mt-20 bg-tinta text-papel">
        <div className="contentor flex flex-col gap-8 py-12 sm:flex-row sm:gap-16">
          <Marca formato="completo" claro />
          <div>
            <address className="text-papel/80 not-italic">
              <p>{salao.morada && `${salao.morada}, `}{salao.localidade}</p>
              {salao.horario && <p className="mt-1">{salao.horario}</p>}
              {salao.email && <p className="mt-1">{salao.email}</p>}
            </address>
            <ul className="mt-1 flex flex-wrap gap-x-5">
              {salao.morada && <li><a className={LIGACAO} href={linkMapa} target="_blank" rel="noopener">Ver no mapa</a></li>}
              <li>
                <a className={LIGACAO} target="_blank" rel="noopener"
                  href={linkWhatsApp("Olá Michelly! Tenho uma dúvida sobre a loja.")}>WhatsApp</a>
              </li>
              {salao.instagram && <li><a className={LIGACAO} href={salao.instagram} target="_blank" rel="noopener">Instagram</a></li>}
            </ul>
            <ul className="mt-3 flex flex-wrap gap-x-5">
              {salao.livroReclamacoes && (
                <li><a className={LIGACAO} href="https://www.livroreclamacoes.pt" target="_blank" rel="noopener">Livro de Reclamações</a></li>
              )}
              <li><Link className={LIGACAO} href="/privacidade">Privacidade</Link></li>
              <li><Link className={LIGACAO} href="/gestao" prefetch={false} rel="nofollow">Área de gestão</Link></li>
            </ul>
            {(salao.nomeFiscal || salao.nif) && (
              <p className="mt-3 text-sm text-papel/80">
                {[salao.nomeFiscal, salao.nif && `NIF ${salao.nif}`].filter(Boolean).join(", ")}
              </p>
            )}
          </div>
        </div>
      </footer>
      <BarraSaco />
    </div>
  );
}
