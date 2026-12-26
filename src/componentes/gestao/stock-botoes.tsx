"use client";

import { useRef, useState } from "react";
import { avisar } from "./avisos";

type Resposta = { stock?: number; erro?: string };

async function pedir(corpo: object): Promise<Resposta> {
  try {
    const r = await fetch("/gestao/api/stock", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo), keepalive: true,
    });
    return (await r.json()) as Resposta;
  } catch {
    return { erro: "Sem ligação. O stock não foi alterado." };
  }
}

/** Botões − e +. Toques rápidos juntam-se enquanto o anterior é guardado. */
export function StockBotoes({ id, nome, stock, preciso = false }: {
  id: string; nome: string; stock: number; preciso?: boolean;
}) {
  const [valor, setValor] = useState(stock);
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const guardado = useRef(stock);
  const porEnviar = useRef(0);
  const aEnviar = useRef(false);

  async function mudar(delta: number) {
    if (valor + delta < 0) return;
    setValor((v) => v + delta);
    porEnviar.current += delta;
    if (aEnviar.current) return;
    aEnviar.current = true;
    while (porEnviar.current !== 0) {
      const lote = porEnviar.current;
      porEnviar.current = 0;
      const r = await pedir({ id, delta: lote });
      if (r.stock !== undefined) guardado.current = r.stock;
      if (r.erro) { porEnviar.current = 0; avisar(r.erro, true); }
      setValor(guardado.current + porEnviar.current);
    }
    aEnviar.current = false;
  }

  async function definir() {
    if (!/^\d{1,5}$/.test(texto.trim())) { avisar("Escreve o stock em números, por exemplo 12.", true); return; }
    setOcupado(true);
    const r = await pedir({ id, esperado: valor, novo: Number(texto) });
    setOcupado(false);
    if (r.stock !== undefined) { guardado.current = r.stock; setValor(r.stock); }
    if (r.erro) avisar(r.erro, true);
    else { setTexto(""); avisar("Stock acertado."); }
  }

  const botao = "grid size-12 place-items-center text-2xl leading-none hover:bg-nevoa disabled:text-cinza/40";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center overflow-hidden rounded-full border border-tinta">
        <button type="button" className={botao} disabled={valor === 0 || ocupado} onClick={() => void mudar(-1)} aria-label={`Tirar um: ${nome}`}>−</button>
        <output className="w-11 text-center text-lg font-semibold tabular-nums" aria-label={`Stock de ${nome}`}>{valor}</output>
        <button type="button" className={botao} disabled={ocupado} onClick={() => void mudar(1)} aria-label={`Juntar um: ${nome}`}>+</button>
      </div>
      {preciso && (
        <div className="flex gap-2">
          <input className="campo w-28" inputMode="numeric" value={texto} placeholder="Acertar" aria-label="Acertar o stock para"
            onChange={(e) => setTexto(e.target.value)} maxLength={5}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void definir(); } }} />
          <button type="button" className="botao-claro" disabled={ocupado || !texto} onClick={() => void definir()}>Acertar</button>
        </div>
      )}
    </div>
  );
}
