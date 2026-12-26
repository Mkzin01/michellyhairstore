import Link from "next/link";
import { exigirAdmin } from "@/lib/gestao/acesso";
import { passaFiltro } from "@/lib/gestao/tipos";

export default async function Resumo() {
  const supabase = await exigirAdmin();
  const [produtos, pedidos] = await Promise.all([
    supabase.from("produtos").select("ativo, stock, minimo")
      .returns<{ ativo: boolean; stock: number; minimo: number }[]>(),
    supabase.from("pedidos").select("id", { count: "exact", head: true }).eq("estado", "pendente"),
  ]);
  if (produtos.error || pedidos.error) throw new Error("Falha ao ler o resumo.");
  const contar = (f: Parameters<typeof passaFiltro>[1]) =>
    produtos.data.filter((p) => passaFiltro(p, f)).length;

  const pendentes = pedidos.count ?? 0;
  const numeros = [
    ["Produtos à venda", contar("venda"), "/gestao/produtos?filtro=venda"],
    ["Stock baixo", contar("baixo"), "/gestao/produtos?filtro=baixo"],
    ["Esgotados", contar("esgotados"), "/gestao/produtos?filtro=esgotados"],
  ] as const;

  return (
    <>
      <h1 className="text-2xl font-semibold">Resumo</h1>
      <Link href="/gestao/pedidos?estado=pendente"
        className={`mt-5 flex items-end justify-between rounded-3xl p-5 ${pendentes ? "bg-tinta text-papel" : "border border-linha"}`}>
        <span className="font-medium">Pedidos por confirmar</span>
        <span className="text-5xl leading-none font-semibold tabular-nums">{pendentes}</span>
      </Link>
      <ul className="mt-3 border-t border-linha">
        {numeros.map(([nome, n, href]) => (
          <li key={href} className="border-b border-linha">
            <Link href={href} className="flex min-h-16 items-center justify-between px-1 hover:bg-nevoa">
              <span>{nome}</span>
              <span className="text-2xl font-semibold tabular-nums">{n}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/gestao/produtos/novo" className="botao-claro mt-6 w-full sm:w-auto">Novo produto</Link>
    </>
  );
}
