import { Catalogo } from "@/componentes/catalogo";
import imagemPc from "@/imagens/inicio-pc.webp";
import imagemTelemovel from "@/imagens/inicio-telemovel.webp";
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
      <section className="relative bg-[#0b0809] text-papel">
        {/* O texto vai por cima da imagem: ao alto no telemóvel, à esquerda no resto. */}
        <picture>
          <source media="(min-width: 40rem)" srcSet={imagemPc.src} width={imagemPc.width} height={imagemPc.height} />
          <img src={imagemTelemovel.src} width={imagemTelemovel.width} height={imagemTelemovel.height}
            alt="Produtos Truss para o cabelo" fetchPriority="high"
            className="mx-auto block w-full max-w-[120rem] sm:h-80 sm:object-cover sm:object-left md:h-96 lg:h-auto lg:max-h-160 lg:object-center" />
        </picture>
        <div className="absolute inset-0 sm:flex sm:items-center">
          <div className="contentor pt-5 sm:pt-0 sm:pb-12 lg:pb-0">
            <h1 className="font-titulo text-[clamp(1.375rem,7.2vw,1.875rem)] leading-tight sm:max-w-80 lg:max-w-sm lg:text-4xl">
              Produtos Truss do salão, para levares para casa
            </h1>
            <p className="mt-2 max-w-[68vw] text-[clamp(0.875rem,4vw,1rem)] leading-snug text-papel/85 sm:mt-3 sm:max-w-72 lg:max-w-sm lg:text-lg">
              Escolhe os produtos, envia o pedido por WhatsApp e levanta na {salao.localidade}.
            </p>
          </div>
        </div>
      </section>
      <section id="produtos" className="contentor scroll-mt-29 pt-6 sm:scroll-mt-31" aria-label="Produtos"><Catalogo produtos={produtos} /></section>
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
