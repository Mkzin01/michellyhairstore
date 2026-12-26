const Fila = ({ className }: { className: string }) => (
  <svg viewBox="0 0 100 20" className={className} aria-hidden focusable="false" fill="currentColor">
    {[0, 20, 40, 60, 80].map((x) => (
      <path key={x} transform={`translate(${x} 0)`}
        d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z" />
    ))}
  </svg>
);

/** Nota de 1 a 5, com meias estrelas. Sem nota, não mostra nada. */
export function Estrelas({ nota, grande = false }: { nota: number | null; grande?: boolean }) {
  if (nota === null) return null;
  const texto = nota.toLocaleString("pt-PT", { minimumFractionDigits: 1 });
  const tamanho = grande ? "h-6 w-30" : "h-4 w-20";
  return (
    <span className="inline-flex items-center gap-1.5" role="img" aria-label={`Avaliação: ${texto} em 5 estrelas`}>
      <span className={`relative block ${tamanho}`}>
        <Fila className={`${tamanho} text-linha`} />
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${nota * 20}%` }}>
          <Fila className={`${tamanho} max-w-none text-ouro`} />
        </span>
      </span>
      <span className={`font-medium tabular-nums ${grande ? "text-base" : "text-sm"}`}>{texto}</span>
    </span>
  );
}
