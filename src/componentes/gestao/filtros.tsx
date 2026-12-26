"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";

/** Pesquisa e filtros no endereço, para a página os aplicar no servidor. */
export function Filtros({ campos, pesquisa, exemplo }: {
  pesquisa: string; exemplo: string;
  campos: { nome: string; rotulo: string; valor: string; opcoes: [string, string][] }[];
}) {
  const router = useRouter();
  const caminho = usePathname();
  const [ocupado, iniciar] = useTransition();
  const aplicar = (f: HTMLFormElement) => {
    const p = new URLSearchParams();
    for (const [k, v] of new FormData(f)) if (typeof v === "string" && v.trim()) p.set(k, v.trim());
    iniciar(() => router.replace(`${caminho}${p.size ? `?${p}` : ""}`, { scroll: false }));
  };
  return (
    <form role="search" className="mt-5 flex flex-wrap gap-2" aria-busy={ocupado}
      onSubmit={(e) => { e.preventDefault(); aplicar(e.currentTarget); }}>
      <div className="flex w-full gap-2 sm:w-auto sm:flex-1">
        <input key={pesquisa} name="q" type="search" className="campo" defaultValue={pesquisa}
          placeholder={exemplo} aria-label={exemplo} enterKeyHint="search" autoComplete="off" />
        <button className="botao-claro shrink-0">Procurar</button>
      </div>
      {campos.map((c) => (
        <select key={`${c.nome}-${c.valor}`} name={c.nome} className="campo flex-1 sm:max-w-44"
          defaultValue={c.valor} aria-label={c.rotulo}
          onChange={(e) => { if (e.currentTarget.form) aplicar(e.currentTarget.form); }}>
          {c.opcoes.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
      ))}
    </form>
  );
}
