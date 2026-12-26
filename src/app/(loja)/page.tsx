import { Catalogo } from "@/componentes/catalogo";
import { salao } from "@/lib/salao";
import { listarProdutosLoja } from "@/lib/supabase/publico";

// A gestão manda atualizar logo que muda algo. A hora é só uma rede de
// segurança, para não gastar as escritas gratuitas do KV da Cloudflare.
export const revalidate = 3600;

const PASSOS = [
  ["Escolhe", "Junta ao saco os produtos que queres. Vês logo o preço e o que há em stock."],
  ["Envia por WhatsApp", "O pedido abre já escrito no WhatsApp da Michelly. Só tens de carregar em enviar."],
  ["Levanta no salão", "A Michelly confirma e reserva os produtos. Pagas e levantas no salão."],
] as const;

export default async function Inicio() {
  const produtos = await listarProdutosLoja();
  return (
    <>
      <section className="contentor pt-7 pb-6 sm:pt-12 sm:pb-9">
        <h1 className="font-titulo text-3xl leading-tight sm:text-5xl">Produtos Truss do salão</h1>
        <p className="mt-2 max-w-xl text-base text-cinza sm:mt-3 sm:text-lg">
          Escolhe, envia o pedido por WhatsApp e levanta na {salao.localidade}.{" "}
          <a href="#como-funciona" className="whitespace-nowrap text-tinta underline underline-offset-4">Como funciona</a>
        </p>
      </section>
      <section className="contentor" aria-label="Produtos"><Catalogo produtos={produtos} /></section>
      <section id="como-funciona" className="contentor mt-20 scroll-mt-20">
        <h2 className="font-titulo text-2xl sm:text-4xl">Como funciona</h2>
        <ol className="mt-6 grid border-t border-tinta sm:grid-cols-3 sm:gap-8">
          {PASSOS.map(([titulo, texto], i) => (
            <li key={titulo} className="flex gap-4 border-b border-linha py-5 sm:block sm:border-0">
              <span className="font-titulo text-3xl leading-none" aria-hidden>{i + 1}</span>
              <div>
                <h3 className="font-semibold sm:mt-4">{titulo}</h3>
                <p className="mt-1 text-cinza">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
