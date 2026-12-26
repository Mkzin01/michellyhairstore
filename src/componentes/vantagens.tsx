// Saco de compras. Só com stock.
const LEVANTAMENTO = ["Levantamento imediato", "M5 8h14l1 13H4L5 8zM8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"] as const;
const VANTAGENS = [
  // Balão de conversa
  ["Aconselhamento por WhatsApp", "M12 4a8 8 0 0 1 0 16 8.3 8.3 0 0 1-3.8-.9L4 20l1-3.9A8 8 0 0 1 12 4zM8.5 10.5h7M8.5 13.5h4.5"],
  // Escudo com visto
  ["Marca profissional de salão", "M12 3l7.5 2.8v5.7c0 4.6-3.2 7.9-7.5 9.5-4.3-1.6-7.5-4.9-7.5-9.5V5.8L12 3zM8.8 11.8l2.3 2.3 4.2-4.4"],
] as const;

export function Vantagens({ stock }: { stock: number }) {
  return (
    <ul className="nota space-y-3 px-5">
      {[...(stock > 0 ? [LEVANTAMENTO] : []), ...VANTAGENS].map(([texto, desenho]) => (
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
