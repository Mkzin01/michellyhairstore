"use client";

import { useEffect, useState } from "react";
import type { Resultado } from "@/lib/gestao/resultado";

const EVENTO = "mh-aviso";
type Aviso = { texto: string; erro: boolean };

export function avisar(texto: string, erro = false) {
  window.dispatchEvent(new CustomEvent<Aviso>(EVENTO, { detail: { texto, erro } }));
}

export function avisarResultado(r: Resultado) {
  if (!r.ok) avisar(r.erro, true);
  else if (r.mensagem) avisar(r.mensagem);
}

/** Mensagem curta no fundo do ecrã. Os erros ficam até serem fechados. */
export function Avisos() {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  useEffect(() => {
    let relogio: ReturnType<typeof setTimeout>;
    const receber = (e: Event) => {
      const novo = (e as CustomEvent<Aviso>).detail;
      clearTimeout(relogio);
      setAviso(novo);
      if (!novo.erro) relogio = setTimeout(() => setAviso(null), 4000);
    };
    window.addEventListener(EVENTO, receber);
    return () => { clearTimeout(relogio); window.removeEventListener(EVENTO, receber); };
  }, []);
  return (
    <div role="status" aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 px-4 sm:bottom-6">
      {aviso && (
        <div className={`pointer-events-auto mx-auto flex max-w-lg items-center gap-3 rounded-full py-1 pr-1 pl-4 text-sm text-papel ${aviso.erro ? "bg-erro" : "bg-tinta"}`}>
          <p className="flex-1 py-2">{aviso.texto}</p>
          <button type="button" className="min-h-11 px-3 font-medium underline underline-offset-4" onClick={() => setAviso(null)}>Fechar</button>
        </div>
      )}
    </div>
  );
}
