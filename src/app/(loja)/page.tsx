import { Catalogo } from "@/componentes/catalogo";
import { IlustracaoProdutos } from "@/componentes/ilustracao-produtos";
import { salao } from "@/lib/salao";
import { listarProdutosLoja } from "@/lib/supabase/publico";

// A gestão manda atualizar logo que muda algo. A hora é só uma rede de
// segurança, para não gastar as escritas gratuitas do KV da Cloudflare.
export const revalidate = 3600;

const PASSOS = [
  ["Escolhe", "Junta ao saco o que precisas. Só aparece como disponível o que está em stock."],
  ["Envia por WhatsApp", "O pedido abre já escrito numa conversa com a Michelly. Só tens de carregar em enviar."],
  ["Levanta no salão", "A Michelly confirma e combina contigo a hora. O pagamento é feito no levantamento."],
] as const;

export default async function Inicio() {
  const produtos = await listarProdutosLoja();
  return (
    <>
      <section className="border-b-8 border-rosa bg-tinta text-papel">
        <div className="contentor pt-8 lg:flex lg:items-end lg:justify-between lg:gap-12 lg:pt-14">
          <div className="lg:pb-14">
            <h1 className="max-w-lg font-titulo text-3xl leading-tight sm:text-5xl sm:leading-tight">
              Produtos Truss do salão, para levares para casa
            </h1>
            <p className="mt-4 max-w-md text-lg leading-snug text-papel/80">
              Escolhe os produtos, envia o pedido por WhatsApp e levanta na {salao.localidade}.
            </p>
          </div>
          <IlustracaoProdutos className="mt-7 w-full max-w-lg shrink-0 lg:mt-0" />
        </div>
      </section>
      <section className="contentor pt-7" aria-label="Produtos"><Catalogo produtos={produtos} /></section>
      <section className="mt-16 -mb-20 bg-areia" aria-label="Como funciona">
        <ol className="contentor grid gap-8 py-12 sm:grid-cols-3 sm:py-16">
          {PASSOS.map(([titulo, texto]) => (
            <li key={titulo}>
              <h2 className="font-titulo text-2xl">{titulo}</h2>
              <p className="mt-1">{texto}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
