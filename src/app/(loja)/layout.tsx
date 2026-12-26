import Link from "next/link";
import { BarraSaco, LigacaoSaco } from "@/componentes/ligacao-saco";
import { Marca } from "@/componentes/marca";
import { linkWhatsApp, salao } from "@/lib/salao";

export default function LayoutLoja({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#conteudo" className="botao sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">
        Saltar para o conteúdo
      </a>
      <header className="sticky top-0 z-20 border-b border-linha bg-papel">
        <div className="contentor flex h-16 items-center justify-between">
          <Link href="/" aria-label={`${salao.nome}, página inicial`}><Marca /></Link>
          <LigacaoSaco />
        </div>
      </header>
      <main id="conteudo" className="flex-1">{children}</main>
      <footer className="mt-20 bg-tinta text-sm text-papel">
        <div className="contentor grid gap-8 py-12 sm:grid-cols-3">
          <div>
            <Marca />
            <p className="mt-5 text-papel/75">{salao.localidade}, Portugal</p>
          </div>
          <address className="space-y-1 not-italic">
            {salao.morada && <p>{salao.morada}</p>}
            {salao.horario && <p>{salao.horario}</p>}
            <p>
              <a className="inline-flex min-h-11 items-center underline underline-offset-4" target="_blank" rel="noopener"
                href={linkWhatsApp("Olá Michelly! Tenho uma dúvida sobre a loja.")}>
                WhatsApp {salao.whatsappVisivel}
              </a>
            </p>
            {salao.instagram && (
              <p><a className="inline-flex min-h-11 items-center underline underline-offset-4" href={salao.instagram} target="_blank" rel="noopener">Instagram</a></p>
            )}
            {salao.email && <p>{salao.email}</p>}
          </address>
          <div className="space-y-1 text-papel/75">
            {salao.nomeFiscal && <p>{salao.nomeFiscal}</p>}
            {salao.nif && <p>NIF {salao.nif}</p>}
            <p><Link className="inline-flex min-h-11 items-center underline underline-offset-4" href="/privacidade">Privacidade</Link></p>
            {salao.livroReclamacoes && (
              <p><a className="inline-flex min-h-11 items-center underline underline-offset-4" href="https://www.livroreclamacoes.pt" target="_blank" rel="noopener">Livro de Reclamações</a></p>
            )}
          </div>
        </div>
      </footer>
      <BarraSaco />
    </div>
  );
}
