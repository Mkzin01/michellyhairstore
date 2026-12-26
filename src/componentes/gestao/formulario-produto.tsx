"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { apagarProduto, guardarProduto } from "@/lib/gestao/acoes";
import { reduzirFoto } from "@/lib/gestao/reduzir-foto";
import { paraCentimos, paraTexto } from "@/lib/precos";
import { nomeCompleto, NOTAS, TIPOS, type LinhaProduto } from "@/lib/produtos";
import { Estrelas } from "../estrelas";
import { avisar, avisarResultado } from "./avisos";
import { BotaoConfirmar } from "./confirmar";
import { StockBotoes } from "./stock-botoes";

const precoInicial = (p: number | null | undefined) =>
  p === null || p === undefined ? "" : paraTexto(paraCentimos(p));

function Campo({ rotulo, ajuda, children }: { rotulo: string; ajuda?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-medium">{rotulo}</span>
      {children}
      {ajuda && <span className="mt-1 block text-sm text-cinza">{ajuda}</span>}
    </label>
  );
}

export function FormularioProduto({ produto: p, foto }: { produto?: LinhaProduto; foto: string | null }) {
  const router = useRouter();
  const [aGuardar, iniciar] = useTransition();
  const [erro, setErro] = useState("");
  const [novaFoto, setNovaFoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [tirarFoto, setTirarFoto] = useState(false);
  const [erroFoto, setErroFoto] = useState("");
  const [nota, setNota] = useState(p?.avaliacao ?? null);
  const [aPreparar, setAPreparar] = useState(false);

  useEffect(() => () => { if (novaFoto) URL.revokeObjectURL(novaFoto.url); }, [novaFoto]);

  async function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const ficheiro = e.target.files?.[0];
    e.target.value = "";
    if (!ficheiro) return;
    setErroFoto("");
    setAPreparar(true);
    try {
      const blob = await reduzirFoto(ficheiro);
      setNovaFoto({ blob, url: URL.createObjectURL(blob) });
      setTirarFoto(false);
    } catch (falha) {
      setErroFoto(falha instanceof Error ? falha.message : "Não foi possível abrir a foto.");
    } finally {
      setAPreparar(false);
    }
  }

  function guardar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    if (novaFoto) dados.set("foto", novaFoto.blob, "foto.jpg");
    if (tirarFoto) dados.set("tirar_foto", "sim");
    setErro("");
    iniciar(async () => {
      try {
        const r = await guardarProduto(dados);
        if (!r.ok) { setErro(r.erro); return; }
        avisarResultado(r);
        router.push("/gestao/produtos");
      } catch {
        setErro("Sem ligação. Os dados continuam aqui: tenta guardar outra vez.");
      }
    });
  }

  const mostrada = novaFoto?.url ?? (tirarFoto ? null : foto);
  const botaoFoto = "botao-claro cursor-pointer px-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2";

  return (
    <>
      <Link href="/gestao/produtos" className="inline-flex min-h-12 items-center text-sm text-cinza underline-offset-4 hover:underline">← Produtos</Link>
      <h1 className="text-2xl font-semibold">{p ? nomeCompleto(p) : "Novo produto"}</h1>
      {p && (
        <section className="mt-5 rounded-3xl border border-linha p-5">
          <h2 className="mb-3 font-medium">Stock <span className="font-normal text-cinza">(guarda logo)</span></h2>
          <StockBotoes key={p.stock} id={p.id} nome={nomeCompleto(p)} stock={p.stock} preciso />
        </section>
      )}
      <form onSubmit={guardar} className="mt-6 space-y-5">
        {p && <input type="hidden" name="id" value={p.id} />}
        <fieldset>
          <legend className="mb-1.5 font-medium">Foto</legend>
          <div className="flex gap-4">
            <div className="grid size-32 shrink-0 place-items-center overflow-hidden rounded-3xl bg-nevoa text-center text-sm text-cinza">
              {aPreparar ? "A preparar…" : mostrada
                // eslint-disable-next-line @next/next/no-img-element -- pré-visualização local
                ? <img src={mostrada} alt="Foto do produto" className="size-full object-cover" />
                : "Sem foto"}
            </div>
            <div className="flex flex-col gap-2">
              <label className={botaoFoto}>Tirar foto
                <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={escolher} />
              </label>
              <label className={botaoFoto}>Escolher foto
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={escolher} />
              </label>
              {mostrada && (
                <button type="button" className="min-h-11 text-sm underline underline-offset-4"
                  onClick={() => { setNovaFoto(null); setTirarFoto(true); }}>Remover foto</button>
              )}
            </div>
          </div>
          <p role="alert" className="mt-2 text-sm text-erro empty:hidden">{erroFoto}</p>
        </fieldset>

        <Campo rotulo="Nome"><input name="nome" className="campo" defaultValue={p?.nome} maxLength={120} required autoComplete="off" /></Campo>
        <div className="grid gap-5 sm:grid-cols-3">
          <Campo rotulo="Linha"><input name="linha" className="campo" defaultValue={p?.linha} maxLength={80} autoComplete="off" /></Campo>
          <Campo rotulo="Tipo">
            <select name="tipo" className="campo" defaultValue={p?.tipo ?? ""} required>
              <option value="" disabled>Escolher</option>
              {TIPOS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Tamanho"><input name="volume" className="campo" defaultValue={p?.volume} maxLength={40} placeholder="300 ml" autoComplete="off" /></Campo>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4">
          <Campo rotulo="Preço (€)"><input name="preco" className="campo" inputMode="decimal" defaultValue={precoInicial(p?.preco)} placeholder="29,90" autoComplete="off" /></Campo>
          <Campo rotulo="Promoção (€)"><input name="preco_promo" className="campo" inputMode="decimal" defaultValue={precoInicial(p?.preco_promo)} placeholder="Opcional" autoComplete="off" /></Campo>
          {!p && <Campo rotulo="Stock"><input name="stock" className="campo" inputMode="numeric" defaultValue="0" maxLength={5} autoComplete="off" /></Campo>}
          <Campo rotulo="Stock mínimo"><input name="minimo" className="campo" inputMode="numeric" defaultValue={p?.minimo ?? 2} maxLength={5} autoComplete="off" /></Campo>
        </div>
        <Campo rotulo="Avaliação das clientes" ajuda="Usa o que as clientes te dizem. Sem avaliação, a loja não mostra estrelas.">
          <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <select name="avaliacao" className="campo max-w-52" value={nota ?? ""}
              onChange={(e) => setNota(e.target.value ? Number(e.target.value) : null)}>
              <option value="">Sem avaliação</option>
              {NOTAS.map((n) => <option key={n} value={n}>{n.toLocaleString("pt-PT")} {n === 1 ? "estrela" : "estrelas"}</option>)}
            </select>
            <Estrelas nota={nota} grande />
          </span>
        </Campo>
        <Campo rotulo="Descrição"><textarea name="descricao" className="campo" rows={4} defaultValue={p?.descricao} maxLength={4000} /></Campo>
        <Campo rotulo="Indicado para"><textarea name="indicado" className="campo" rows={2} defaultValue={p?.indicado} maxLength={2000} /></Campo>
        <Campo rotulo="Modo de uso"><textarea name="modo_uso" className="campo" rows={4} defaultValue={p?.modo_uso} maxLength={4000} /></Campo>
        <div className="border-y border-linha">
          {([["ativo", "Mostrar na loja", p?.ativo ?? false], ["destaque", "Pôr em destaque", p?.destaque ?? false]] as const).map(([nome, rotulo, valor]) => (
            <label key={nome} className="flex min-h-14 cursor-pointer items-center justify-between border-linha not-first:border-t">
              <span>{rotulo}</span>
              <input type="checkbox" name={nome} defaultChecked={valor} className="size-6 accent-tinta" />
            </label>
          ))}
        </div>
        <p role="alert" className="nota-erro empty:hidden">{erro}</p>
        <button className="botao min-h-14 w-full text-base" disabled={aGuardar || aPreparar}>
          {aGuardar ? "A guardar…" : p ? "Guardar alterações" : "Criar produto"}
        </button>
      </form>
      {p && (
        <div className="mt-10">
          <BotaoConfirmar className="min-h-12 text-sm text-erro underline underline-offset-4"
            titulo="Apagar este produto?" confirmar="Apagar"
            texto={`${nomeCompleto(p)} sai da loja e não dá para recuperar. Os pedidos antigos mantêm-se. Se for só por uns tempos, esconde-o.`}
            acao={async () => {
              try { return await apagarProduto(p.id); }
              catch { avisar("Sem ligação.", true); return { ok: false, erro: "Sem ligação. Tenta outra vez." }; }
            }}
            depois={() => router.push("/gestao/produtos")}>
            Apagar produto
          </BotaoConfirmar>
        </div>
      )}
    </>
  );
}
