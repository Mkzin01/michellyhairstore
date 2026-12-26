"use client";

import { useTransition } from "react";
import { mostrarProduto } from "@/lib/gestao/acoes";
import { avisarResultado } from "./avisos";

export function BotaoMostrar({ id, ativo, nome }: { id: string; ativo: boolean; nome: string }) {
  const [ocupado, iniciar] = useTransition();
  const texto = ativo ? "Esconder" : "Mostrar";
  return (
    <button type="button" disabled={ocupado} aria-label={`${texto}: ${nome}`}
      className="min-h-12 px-3 text-sm underline underline-offset-4 disabled:text-cinza"
      onClick={() => iniciar(async () => avisarResultado(await mostrarProduto(id, !ativo)))}>
      {texto}
    </button>
  );
}
