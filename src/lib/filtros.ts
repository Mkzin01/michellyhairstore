"use client";

import { useSyncExternalStore } from "react";
import type { Ordem } from "./produtos";

const MUDOU = "mh-filtros";
const subscrever = (f: () => void) => {
  window.addEventListener("popstate", f);
  window.addEventListener(MUDOU, f);
  return () => {
    window.removeEventListener("popstate", f);
    window.removeEventListener(MUDOU, f);
  };
};

/** Os filtros vivem no endereço: voltar atrás de um produto mantém-nos. */
export function useFiltros() {
  const texto = useSyncExternalStore(subscrever, () => window.location.search, () => "");
  const p = new URLSearchParams(texto);
  const mudar = (chave: string, valor: string) => {
    const novo = new URLSearchParams(window.location.search);
    if (valor) novo.set(chave, valor); else novo.delete(chave);
    const s = novo.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${s ? `?${s}` : ""}`);
    window.dispatchEvent(new Event(MUDOU));
  };
  const limpar = () => {
    window.history.replaceState(null, "", window.location.pathname);
    window.dispatchEvent(new Event(MUDOU));
  };
  const ordem = p.get("ordem");
  return {
    pesquisa: p.get("q") ?? "",
    tipo: p.get("tipo") ?? "",
    ordem: (ordem === "preco-asc" || ordem === "preco-desc" ? ordem : "destaque") as Ordem,
    mudar, limpar,
  };
}
