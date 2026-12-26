const FORMATOS = {
  horizontal: { src: "/logotipo-horizontal.svg", width: 213, height: 44 },
  completo: { src: "/logotipo.svg", width: 160, height: 110 },
};

/** Logótipo. `claro` põe-no a branco, para fundos escuros. */
export function Marca({ formato = "horizontal", claro = false, className = "" }: {
  formato?: keyof typeof FORMATOS; claro?: boolean; className?: string;
}) {
  // SVG pequeno e fixo: o otimizador de imagens não ajudava em nada.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...FORMATOS[formato]} alt="Michelly Store" className={`${claro ? "invert" : ""} ${className}`} />;
}
