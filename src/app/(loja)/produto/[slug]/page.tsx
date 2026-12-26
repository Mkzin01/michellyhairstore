import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotaoAdicionar } from "@/componentes/botao-adicionar";
import { Estrelas } from "@/componentes/estrelas";
import { Etiquetas, Preco } from "@/componentes/etiquetas";
import { Foto } from "@/componentes/foto";
import { Disponibilidade, Vantagens } from "@/componentes/vantagens";
import { formatarPreco, paraNumeric } from "@/lib/precos";
import { nomeCompleto } from "@/lib/produtos";
import { linkWhatsApp, salao } from "@/lib/salao";
import { siteUrl } from "@/lib/site";
import { obterProdutoLoja } from "@/lib/supabase/publico";

export const revalidate = 3600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ slug: string }> };

const resumir = (texto: string) => {
  const limpo = texto.replace(/\s+/g, " ").trim();
  return limpo.length > 155 ? `${limpo.slice(0, 154).trimEnd()}…` : limpo;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await obterProdutoLoja(slug);
  if (!p) return { title: "Produto não encontrado", robots: { index: false } };
  const nome = nomeCompleto(p);
  const descricao = resumir(p.descricao)
    || `${nome} por ${formatarPreco(p.preco)}. Levantamento no salão, na ${salao.localidade}.`;
  return {
    title: nome,
    description: descricao,
    alternates: { canonical: `/produto/${p.slug}` },
    openGraph: {
      type: "website", locale: "pt_PT", siteName: salao.loja,
      title: nome, description: descricao, url: `/produto/${p.slug}`,
      images: [{ url: p.foto ?? "/partilha.png", alt: nome }],
    },
  };
}

export default async function PaginaProduto({ params }: Props) {
  const { slug } = await params;
  const p = await obterProdutoLoja(slug);
  if (!p) notFound();

  const nome = nomeCompleto(p);
  const endereco = `${siteUrl}/produto/${p.slug}`;
  const dados = {
    "@context": "https://schema.org", "@type": "Product",
    name: nome, brand: { "@type": "Brand", name: "Truss" },
    ...(p.descricao && { description: p.descricao }),
    ...(p.foto && { image: p.foto }),
    offers: {
      "@type": "Offer", url: endereco, priceCurrency: "EUR", price: paraNumeric(p.preco),
      availability: `https://schema.org/${p.stock ? "InStock" : "OutOfStock"}`,
    },
  };

  return (
    <div className="contentor pt-2 sm:pt-6">
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dados).replaceAll("<", "\\u003c") }} />
      <Link href="/" className="inline-flex min-h-12 items-center text-sm text-cinza underline-offset-4 hover:underline">
        ← Todos os produtos
      </Link>
      <div className="grid gap-6 sm:mt-2 md:grid-cols-2 md:gap-12">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-nevoa md:sticky md:top-24 md:self-start">
          <Foto src={p.foto} alt={nome} prioridade inteira sizes="(min-width: 768px) 50vw, 100vw" />
        </div>
        <div>
          <div className="flex flex-wrap gap-1"><Etiquetas produto={p} /></div>
          {p.linha && <p className="mt-3 text-sm text-cinza">{p.linha}</p>}
          <h1 className="mt-1 font-titulo text-3xl leading-tight sm:text-4xl">{p.nome}</h1>
          <p className="mt-1 text-cinza">{[p.tipo === "Outro" ? "" : p.tipo, p.volume].filter(Boolean).join(", ")}</p>
          {p.avaliacao !== null && (
            <div className="mt-3">
              <Estrelas nota={p.avaliacao} grande />
              <p className="mt-1 text-sm text-cinza">Nota dada pelo salão, com base na opinião das clientes.</p>
            </div>
          )}
          <div className="mt-4"><Preco produto={p} grande /></div>
          <div className="mt-2"><Disponibilidade stock={p.stock} /></div>
          <div className="mt-5">
            {p.stock > 0 ? <BotaoAdicionar produto={p} largo /> : (
              <>
                <a className="botao w-full" target="_blank" rel="noopener" href={linkWhatsApp(
                  `Olá Michelly! Avisa-me, por favor, quando voltares a ter ${nome}.\n${endereco}`)}>
                  Avisa-me
                </a>
                <p className="mt-2 text-sm text-cinza">Abre o WhatsApp com a mensagem já escrita.</p>
              </>
            )}
          </div>
          <div className="mt-5"><Vantagens stock={p.stock} /></div>
          {([["Descrição", p.descricao], ["Indicado para", p.indicado], ["Modo de uso", p.modoUso]] as const)
            .filter(([, texto]) => texto.trim())
            .map(([titulo, texto]) => (
              <section key={titulo} className="mt-6 border-t border-linha pt-5">
                <h2 className="font-semibold">{titulo}</h2>
                <p className="mt-2 max-w-prose leading-relaxed whitespace-pre-line text-tinta/85">{texto}</p>
              </section>
            ))}
        </div>
      </div>
    </div>
  );
}
