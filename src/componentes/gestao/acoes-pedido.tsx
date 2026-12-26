"use client";

import { useTransition } from "react";
import { mudarEstado } from "@/lib/gestao/acoes";
import type { Resultado } from "@/lib/gestao/resultado";
import type { Estado } from "@/lib/gestao/tipos";
import { avisarResultado } from "./avisos";
import { BotaoConfirmar } from "./confirmar";

const SEGUINTE: Partial<Record<Estado, { estado: Estado; texto: string }>> = {
  pendente: { estado: "confirmado", texto: "Confirmar e reservar" },
  confirmado: { estado: "levantado", texto: "Marcar como levantado" },
};

export function AcoesPedido({ id, codigo, estado }: { id: string; codigo: string; estado: Estado }) {
  const [ocupado, iniciar] = useTransition();
  if (estado === "cancelado") return null;
  const seguinte = SEGUINTE[estado];
  const mudar = async (novo: Estado): Promise<Resultado> => {
    try { return await mudarEstado(id, novo); }
    catch { return { ok: false, erro: "Sem ligação. Atualiza a página para ver o estado do pedido." }; }
  };
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {seguinte && (
        <button type="button" className="botao flex-1 sm:flex-none" disabled={ocupado}
          onClick={() => iniciar(async () => avisarResultado(await mudar(seguinte.estado)))}>
          {ocupado ? "Um momento…" : seguinte.texto}
        </button>
      )}
      <BotaoConfirmar className="min-h-12 px-3 text-sm text-erro underline underline-offset-4"
        titulo={`Cancelar o pedido ${codigo}?`} confirmar="Cancelar pedido"
        texto={estado === "pendente"
          ? "Um pedido cancelado não volta a abrir. O stock não muda."
          : "Os produtos voltam ao stock. Um pedido cancelado não volta a abrir."}
        acao={() => mudar("cancelado")}>
        Cancelar
      </BotaoConfirmar>
    </div>
  );
}
