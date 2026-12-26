import { salao } from "@/lib/salao";

const VANTAGENS = [
  // Saco de compras
  [`Levantamento na ${salao.localidade}`, "M5 8h14l1 13H4L5 8zM8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"],
  // Carteira
  ["Só pagas quando levantas", "M4 7.5h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5h12v3M16.5 13.5h.01"],
  // Escudo com visto
  ["Marca profissional de salão", "M12 3l7.5 2.8v5.7c0 4.6-3.2 7.9-7.5 9.5-4.3-1.6-7.5-4.9-7.5-9.5V5.8L12 3zM8.8 11.8l2.3 2.3 4.2-4.4"],
] as const;

export function Vantagens() {
  return (
    <ul className="nota space-y-3 px-5">
      {VANTAGENS.map(([texto, desenho]) => (
        <li key={texto} className="flex items-center gap-3 font-medium">
          <svg viewBox="0 0 24 24" className="size-6 shrink-0 text-castanho" fill="none" stroke="currentColor"
            strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
            <path d={desenho} />
          </svg>
          {texto}
        </li>
      ))}
    </ul>
  );
}

/** Linha por baixo do preço. */
export function Disponibilidade({ stock }: { stock: number }) {
  const ha = stock > 0;
  return (
    <p className={`flex items-center gap-2 font-medium ${ha ? "text-verde" : "text-cinza"}`}>
      <span className="size-2 shrink-0 rounded-full bg-current" aria-hidden />
      {ha ? "Em stock · disponível para levantamento" : "Esgotado de momento"}
    </p>
  );
}
