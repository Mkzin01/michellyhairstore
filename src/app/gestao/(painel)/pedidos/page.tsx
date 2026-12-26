import type { Metadata } from "next";
import Link from "next/link";
import { AcoesPedido } from "@/componentes/gestao/acoes-pedido";
import { Filtros } from "@/componentes/gestao/filtros";
import { exigirAdmin } from "@/lib/gestao/acesso";
import { eEstado, ESTADOS, type Estado, type Pedido } from "@/lib/gestao/tipos";
import { formatarPreco, paraCentimos } from "@/lib/precos";
import { nomeCompleto } from "@/lib/produtos";

export const metadata: Metadata = { title: "Pedidos" };

const POR_PAGINA = 30;
const data = new Intl.DateTimeFormat("pt-PT", {
  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Lisbon",
});
const CORES: Record<Estado, string> = {
  pendente: "bg-tinta text-papel",
  confirmado: "ring-1 ring-tinta",
  levantado: "bg-nevoa text-cinza",
  cancelado: "bg-nevoa text-cinza line-through",
};

export default async function Pedidos({ searchParams }: PageProps<"/gestao/pedidos">) {
  const supabase = await exigirAdmin();
  const { q, estado: e, pagina: n } = await searchParams;
  const estado = eEstado(e) ? e : null;
  // Só letras, números, espaços e hífen: o texto entra num filtro da API.
  const pesquisa = (typeof q === "string" ? q : "").replace(/[^\p{L}\p{N} -]/gu, "").trim().slice(0, 60);
  const pagina = typeof n === "string" && /^[1-9]\d{0,4}$/.test(n) ? Number(n) : 1;

  const inicio = (pagina - 1) * POR_PAGINA;
  let consulta = supabase.from("pedidos").select()
    .order("criado", { ascending: false }).range(inicio, inicio + POR_PAGINA);
  if (estado) consulta = consulta.eq("estado", estado);
  if (pesquisa) consulta = consulta.or(`codigo.ilike."%${pesquisa}%",cliente.ilike."%${pesquisa}%"`);
  const { data: linhas, error } = await consulta.returns<Pedido[]>();
  if (error) throw new Error(error.message);
  const pedidos = linhas.slice(0, POR_PAGINA);

  const ligacao = (p: number) => ({
    pathname: "/gestao/pedidos",
    query: { ...(estado && { estado }), ...(pesquisa && { q: pesquisa }), ...(p > 1 && { pagina: p }) },
  });

  return (
    <>
      <h1 className="text-2xl font-semibold">Pedidos</h1>
      <Filtros pesquisa={pesquisa} exemplo="Código ou cliente" campos={[
        { nome: "estado", rotulo: "Filtrar por estado", valor: estado ?? "", opcoes: [["", "Todos os estados"], ...Object.entries(ESTADOS)] },
      ]} />
      {!pedidos.length && (
        <p className="mt-5 border-y border-linha py-12 text-center text-cinza">
          {estado || pesquisa || pagina > 1 ? "Nenhum pedido com estes filtros." : "Ainda não há pedidos."}
        </p>
      )}
      <ul className="mt-5 space-y-3">
        {pedidos.map((p) => {
          const total = paraCentimos(p.total);
          const mensagem = p.total_mensagem === null ? total : paraCentimos(p.total_mensagem);
          return (
            <li key={p.id} className="rounded-3xl border border-linha p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold tabular-nums">{p.codigo}</h2>
                  <p className="text-sm text-cinza">{data.format(new Date(p.criado))}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1.5 text-xs leading-none font-medium ${CORES[p.estado]}`}>{ESTADOS[p.estado]}</span>
              </div>
              <p className="mt-3 text-lg break-words">{p.cliente}</p>
              {p.nota && <p className="mt-2 rounded-2xl bg-nevoa p-3 text-sm break-words whitespace-pre-line">{p.nota}</p>}
              <ul className="mt-3 space-y-1 text-sm">
                {p.itens.map((i) => (
                  <li key={i.produto_id} className="flex justify-between gap-3">
                    <span>{i.quantidade}x {nomeCompleto(i)}</span>
                    <span className="shrink-0 tabular-nums">{formatarPreco(paraCentimos(i.subtotal))}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex justify-between border-t border-linha pt-3 font-semibold">
                <span>Total</span><span className="tabular-nums">{formatarPreco(total)}</span>
              </p>
              {mensagem !== total && (
                <p className="mt-2 text-sm text-erro">
                  Atenção: na mensagem do WhatsApp o total era {formatarPreco(mensagem)}. O preço mudou entretanto.
                </p>
              )}
              <AcoesPedido id={p.id} codigo={p.codigo} estado={p.estado} />
            </li>
          );
        })}
      </ul>
      {(pagina > 1 || linhas.length > POR_PAGINA) && (
        <nav aria-label="Páginas" className="mt-6 flex justify-between">
          {pagina > 1 ? <Link className="botao-claro" href={ligacao(pagina - 1)}>Mais recentes</Link> : <span />}
          {linhas.length > POR_PAGINA && <Link className="botao-claro" href={ligacao(pagina + 1)}>Mais antigos</Link>}
        </nav>
      )}
    </>
  );
}
