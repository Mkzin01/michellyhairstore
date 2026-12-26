"use client";

import { useRef, useTransition } from "react";
import type { Resultado } from "@/lib/gestao/resultado";
import { avisarResultado } from "./avisos";

/** Botão que pede confirmação antes de fazer algo difícil de desfazer. */
export function BotaoConfirmar({ className, children, titulo, texto, confirmar, acao, depois }: {
  className: string; children: React.ReactNode; titulo: string; texto: string; confirmar: string;
  acao: () => Promise<Resultado>; depois?: () => void;
}) {
  const janela = useRef<HTMLDialogElement>(null);
  const [ocupado, iniciar] = useTransition();
  return (
    <>
      <button type="button" className={className} onClick={() => janela.current?.showModal()}>{children}</button>
      <dialog ref={janela} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl bg-papel p-6 text-left text-tinta backdrop:bg-tinta/50">
        <h2 className="text-lg font-semibold">{titulo}</h2>
        <p className="mt-2 text-cinza">{texto}</p>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <button type="button" className="botao-claro px-2" onClick={() => janela.current?.close()} autoFocus>Voltar</button>
          <button type="button" className="botao border-erro bg-erro px-2 hover:bg-erro/85" disabled={ocupado}
            onClick={() => iniciar(async () => {
              const r = await acao();
              janela.current?.close();
              avisarResultado(r);
              if (r.ok) depois?.();
            })}>
            {ocupado ? "Um momento…" : confirmar}
          </button>
        </div>
      </dialog>
    </>
  );
}
