"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { registarPedido } from "@/lib/api-loja";
import { gerarCodigo, limparNome, mensagemPedido, totalDe } from "@/lib/pedido";
import { formatarPreco } from "@/lib/precos";
import { maximoPedido, nomeCompleto } from "@/lib/produtos";
import {
  esvaziar, fecharPedidoAberto, guardarPedidoAberto, lerPedidoAberto, mudarQuantidade, usePedidoAberto, useSaco,
  verificarSaco, type ItemSaco, type PedidoAberto,
} from "@/lib/saco";
import { linkWhatsApp } from "@/lib/salao";
import { Foto } from "./foto";

const RESERVA = "O pedido só fica reservado depois de a Michelly confirmar.";

type Verificacao = "a-verificar" | "ok" | "falhou";

export function Saco() {
  const itens = useSaco();
  const pedido = usePedidoAberto();
  const [verificacao, setVerificacao] = useState<Verificacao>("a-verificar");
  // Vivem aqui, e não no formulário, para se verem mesmo que o saco fique vazio.
  const [avisos, setAvisos] = useState<string[]>([]);
  const verificar = itens.length > 0 && !pedido;

  // Ao abrir, ao voltar à página e a cada minuto.
  useEffect(() => {
    if (!verificar) return;
    const correr = async () => {
      try {
        const novos = await verificarSaco();
        if (novos.length) setAvisos((antes) => [...new Set([...antes, ...novos])]);
        setVerificacao("ok");
      } catch {
        setVerificacao((v) => (v === "ok" ? v : "falhou"));
      }
    };
    void correr();
    const visivel = () => { if (document.visibilityState === "visible") void correr(); };
    document.addEventListener("visibilitychange", visivel);
    const relogio = setInterval(visivel, 60_000);
    return () => {
      document.removeEventListener("visibilitychange", visivel);
      clearInterval(relogio);
    };
  }, [verificar]);

  if (pedido) return <FaltaEnviar pedido={pedido} />;
  return (
    <>
      <h1 className="font-titulo text-3xl sm:text-4xl">O teu saco</h1>
      <div aria-live="polite">
        {avisos.length > 0 && (
          <ul className="mt-5 space-y-1 border-l-4 border-tinta bg-nevoa p-4 text-sm">
            {avisos.map((a) => <li key={a}>{a}</li>)}
          </ul>
        )}
        {verificacao === "falhou" && itens.length > 0 && (
          <p className="mt-5 border-l-4 border-erro bg-nevoa p-4 text-sm">
            Não conseguimos confirmar os preços e o stock agora. Podes enviar na mesma: a Michelly confirma contigo.
          </p>
        )}
      </div>
      {itens.length
        ? <Formulario itens={itens} bloqueado={verificacao === "a-verificar"} aoEnviar={() => setAvisos([])} />
        : <Vazio />}
    </>
  );
}

function Vazio() {
  return (
    <>
      <p className="mt-5 text-cinza">O saco está vazio.</p>
      <Link href="/" className="botao mt-6">Ver produtos</Link>
    </>
  );
}

function Formulario({ itens, bloqueado, aoEnviar }: {
  itens: ItemSaco[]; bloqueado: boolean; aoEnviar: () => void;
}) {
  const [codigo] = useState(gerarCodigo);
  const [nome, setNome] = useState("");
  const [nota, setNota] = useState("");
  const [erroNome, setErroNome] = useState(false);
  const campoNome = useRef<HTMLInputElement>(null);

  const total = totalDe(itens);
  const link = linkWhatsApp(mensagemPedido({ codigo, itens, nome, nota }));

  // O botão é um link verdadeiro: o browser abre o WhatsApp pelo toque da
  // cliente, sem window.open nem esperas, por isso nunca é um pop-up.
  function enviar(e: React.MouseEvent) {
    const limpo = limparNome(nome);
    if (bloqueado) { e.preventDefault(); return; }
    if (!limpo) {
      e.preventDefault();
      setErroNome(true);
      campoNome.current?.focus();
      return;
    }
    const novo = { codigo, link, registo: "a-registar", motivo: null } as const;
    void registarPedido({
      codigo, nome: limpo, nota: nota.trim(), total,
      itens: itens.map(({ id, quantidade }) => ({ id, quantidade })),
    }).then((r) => {
      if (lerPedidoAberto()?.codigo !== codigo) return;
      guardarPedidoAberto({ ...novo, registo: r.ok ? "registado" : "falhou", motivo: r.ok ? null : r.motivo });
    });
    // Só depois de o browser seguir o link, para ele não desaparecer antes.
    setTimeout(() => {
      if (!lerPedidoAberto()) guardarPedidoAberto(novo);
      aoEnviar();
      window.scrollTo(0, 0);
    }, 0);
  }

  return (
    <>
      <ul className="mt-6 border-t border-linha">
        {itens.map((i) => {
          const maximo = maximoPedido(i.stock);
          const completo = nomeCompleto(i);
          return (
            <li key={i.id} className="flex gap-4 border-b border-linha py-4">
              <Link href={`/produto/${i.slug}`} className="relative block h-25 w-20 shrink-0 overflow-hidden bg-nevoa" aria-label={completo}>
                <Foto src={i.foto} alt="" sizes="80px" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium break-words">{i.nome}</p>
                    <p className="text-sm text-cinza">
                      {[i.volume, `${formatarPreco(i.preco)} cada`].filter(Boolean).join(", ")}
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold tabular-nums">{formatarPreco(i.preco * i.quantidade)}</p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center border border-tinta">
                    <button type="button" className="grid size-11 place-items-center text-xl hover:bg-nevoa disabled:text-cinza/50"
                      disabled={i.quantidade <= 1} onClick={() => mudarQuantidade(i.id, i.quantidade - 1)}
                      aria-label={`Menos um: ${completo}`}>−</button>
                    <span className="w-8 text-center font-medium tabular-nums" aria-live="polite">{i.quantidade}</span>
                    <button type="button" className="grid size-11 place-items-center text-xl hover:bg-nevoa disabled:text-cinza/50"
                      disabled={i.quantidade >= maximo} onClick={() => mudarQuantidade(i.id, i.quantidade + 1)}
                      aria-label={`Mais um: ${completo}`}>+</button>
                  </div>
                  <button type="button" className="min-h-11 px-2 text-sm text-cinza underline underline-offset-4"
                    onClick={() => mudarQuantidade(i.id, 0)} aria-label={`Remover ${completo}`}>Remover</button>
                </div>
                {i.quantidade >= maximo && (
                  <p className="mt-2 text-sm text-cinza">
                    {maximo < i.stock ? `Máximo de ${maximo} por pedido.` : `É tudo o que há em stock.`}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-5 flex items-baseline justify-between text-xl font-semibold">
        <span>Total</span><span className="tabular-nums">{formatarPreco(total)}</span>
      </p>

      <div className="mt-8 space-y-5">
        <div>
          <label htmlFor="nome" className="mb-1.5 block font-medium">O teu nome</label>
          <input id="nome" ref={campoNome} className="campo" value={nome} maxLength={80} autoComplete="name"
            required aria-invalid={erroNome} aria-describedby={erroNome ? "erro-nome" : undefined}
            onChange={(e) => { setNome(e.target.value); setErroNome(false); }} />
          {erroNome && <p id="erro-nome" className="mt-1.5 text-sm text-erro">Escreve o teu nome para enviares o pedido.</p>}
        </div>
        <div>
          <label htmlFor="nota" className="mb-1.5 block font-medium">Nota <span className="font-normal text-cinza">(opcional)</span></label>
          <textarea id="nota" className="campo" rows={3} maxLength={500} value={nota}
            onChange={(e) => setNota(e.target.value)} placeholder="Por exemplo, quando podes passar no salão" />
        </div>
      </div>

      <a href={link} target="_blank" rel="noopener" onClick={enviar} aria-disabled={bloqueado}
        className={`botao mt-6 min-h-14 w-full text-base ${bloqueado ? "opacity-60" : ""}`}>
        {bloqueado ? "A confirmar preços e stock…" : "Enviar pedido por WhatsApp"}
      </a>
      <p className="mt-3 text-center text-sm text-cinza">Levantamento no salão. {RESERVA}</p>
    </>
  );
}

function FaltaEnviar({ pedido }: { pedido: PedidoAberto }) {
  return (
    <>
      <p className="text-sm text-cinza">Pedido {pedido.codigo}</p>
      <h1 className="mt-1 font-titulo text-4xl sm:text-5xl">Falta só enviar</h1>
      <p className="mt-4 max-w-prose text-lg">
        Abrimos o WhatsApp com o teu pedido já escrito. Carrega em enviar para a Michelly o receber.
      </p>
      <p className="mt-2 text-cinza">{RESERVA}</p>
      <div aria-live="polite">
        {pedido.registo === "falhou" && pedido.motivo && (
          <p className="mt-5 border-l-4 border-tinta bg-nevoa p-4 text-sm">
            {pedido.motivo} Podes enviar a mensagem na mesma e combinar com a Michelly.
          </p>
        )}
      </div>
      <div className="mt-8 grid gap-3 sm:max-w-md">
        <a href={pedido.link} target="_blank" rel="noopener" className="botao min-h-14 text-base">Abrir o WhatsApp outra vez</a>
        <button type="button" className="botao-claro"
          onClick={() => { esvaziar(); fecharPedidoAberto(); }}>Já enviei, esvaziar o saco</button>
        <button type="button" className="min-h-12 text-sm underline underline-offset-4"
          onClick={() => fecharPedidoAberto()}>Voltar ao saco</button>
      </div>
    </>
  );
}
