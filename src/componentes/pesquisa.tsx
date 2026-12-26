"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useFiltros } from "@/lib/filtros";

/** Lupa do cabeçalho. Na página inicial filtra enquanto se escreve; nas outras
 *  leva para lá ao carregar em pesquisar. */
export function Pesquisa() {
  const caminho = usePathname();
  const router = useRouter();
  const { pesquisa, mudar } = useFiltros();
  const campo = useRef<HTMLInputElement>(null);
  const lupa = useRef<HTMLButtonElement>(null);
  const [abertaEm, setAbertaEm] = useState("");
  const [texto, setTexto] = useState("");
  const inicio = caminho === "/";
  // Com uma pesquisa ativa fica sempre à vista, para se perceber o que filtra.
  const aberta = abertaEm === caminho || (inicio && pesquisa !== "");

  const irParaProdutos = () => document.getElementById("produtos")?.scrollIntoView();
  const abrir = () => {
    // Já dentro do toque, senão o iPhone não abre o teclado.
    flushSync(() => { setAbertaEm(caminho); setTexto(""); });
    campo.current?.focus();
  };
  const fechar = () => {
    setAbertaEm("");
    if (inicio) mudar("q", "");
    lupa.current?.focus();
  };

  return (
    <>
      <button ref={lupa} type="button" onClick={aberta ? fechar : abrir} aria-expanded={aberta}
        aria-label={aberta ? "Fechar pesquisa" : "Abrir pesquisa"} className="grid size-11 place-items-center">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8"
          strokeLinecap="round" aria-hidden focusable="false">
          <path d={aberta ? "M5 5l14 14M19 5L5 19" : "M16.2 16.2L21 21M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z"} />
        </svg>
      </button>
      {aberta && (
        <form role="search" className="order-last basis-full pb-3" onSubmit={(e) => {
          e.preventDefault();
          if (inicio) { campo.current?.blur(); irParaProdutos(); }
          else if (texto.trim()) router.push(`/?q=${encodeURIComponent(texto.trim())}#produtos`);
        }}>
          <input ref={campo} type="search" className="campo [&::-webkit-search-cancel-button]:hidden" value={inicio ? pesquisa : texto}
            onChange={(e) => {
              if (!inicio) return setTexto(e.target.value);
              setAbertaEm(caminho);
              mudar("q", e.target.value);
              irParaProdutos();
            }}
            onKeyDown={(e) => { if (e.key === "Escape") fechar(); }}
            placeholder="Procurar produto" aria-label="Procurar produto" autoComplete="off" enterKeyHint="search" />
        </form>
      )}
    </>
  );
}
