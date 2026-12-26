/** Embalagens desenhadas da faixa de entrada. Só decoração: sem marcas nem produtos reais. */
export function IlustracaoProdutos({ className }: { className?: string }) {
  const linhas = (x: number, y: number, cor: string, l = 26) => (
    <g fill={cor}>
      <rect x={x} y={y} width={l} height="2.5" />
      <rect x={x} y={y + 7} width={l * 0.72} height="1.5" />
      <rect x={x} y={y + 12} width={l * 0.85} height="1.5" />
    </g>
  );
  return (
    <svg viewBox="0 0 444 136" className={className} aria-hidden focusable="false">
      {/* Champô */}
      <rect x="9" y="4" width="35" height="20" rx="4" fill="#89837e" />
      <path d="M31 4h9a4 4 0 0 1 4 4v16H31z" fill="#6f6963" />
      <rect x="1" y="20" width="50" height="116" rx="9" fill="#c39a88" />
      <path d="M34 20h8a9 9 0 0 1 9 9v98a9 9 0 0 1-9 9h-8z" fill="#a67f70" />
      <rect x="6" y="29" width="2.5" height="96" rx="1" fill="#dcbfb2" />
      {linhas(12, 63, "#fff")}
      {/* Bisnaga */}
      <path d="M77 9h56l-6 107H83z" fill="#f7f4f0" />
      <path d="M115 9h18l-6 107h-12z" fill="#dcd8d2" />
      <rect x="82" y="110" width="46" height="26" rx="4" fill="#c39a88" />
      <path d="M115 110h9a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4h-9z" fill="#a67f70" />
      {linhas(91, 47, "#c39a88")}
      {/* Doseador escuro */}
      <path d="M181 18V1h25v7h-17v10z" fill="#6f6963" />
      <rect x="171" y="18" width="26" height="14" rx="2" fill="#89837e" />
      <rect x="160" y="29" width="48" height="107" rx="9" fill="#59473e" />
      <path d="M191 29h8a9 9 0 0 1 9 9v89a9 9 0 0 1-9 9h-8z" fill="#463730" />
      <rect x="165" y="38" width="2.5" height="87" rx="1" fill="#836f64" />
      {linhas(171, 66, "#fff")}
      {/* Máscara */}
      <rect x="227" y="88" width="72" height="48" rx="9" fill="#f7f4f0" />
      <path d="M281 88h18v39a9 9 0 0 1-9 9h-9z" fill="#dcd8d2" />
      <rect x="222" y="69" width="81" height="23" rx="5" fill="#c39a88" />
      <path d="M281 69h17a5 5 0 0 1 5 5v13a5 5 0 0 1-5 5h-17z" fill="#a67f70" />
      <rect x="230" y="74" width="2.5" height="13" rx="1" fill="#dcbfb2" />
      {linhas(243, 106, "#c39a88", 36)}
      {/* Doseador claro */}
      <path d="M322 2q0-4 4-4h31a3 3 0 0 1 3 3v8h-12v14h-14V13h-12z" fill="#6f6963" transform="translate(0 4)" />
      <rect x="328" y="22" width="25" height="13" rx="2" fill="#4c4743" />
      <rect x="319" y="33" width="43" height="103" rx="9" fill="#f7f4f0" />
      <path d="M345 33h8a9 9 0 0 1 9 9v85a9 9 0 0 1-9 9h-8z" fill="#dcd8d2" />
      {linhas(329, 69, "#c39a88", 22)}
      {/* Óleo */}
      <rect x="409" y="36" width="22" height="39" rx="4" fill="#c39a88" />
      <path d="M422 36h5a4 4 0 0 1 4 4v35h-9z" fill="#a67f70" />
      <rect x="398" y="71" width="44" height="65" rx="9" fill="#9b6536" />
      <path d="M426 71h7a9 9 0 0 1 9 9v47a9 9 0 0 1-9 9h-7z" fill="#7f5029" />
      <rect x="403" y="80" width="2.5" height="46" rx="1" fill="#bd8a5e" />
      {linhas(408, 95, "#fff", 22)}
    </svg>
  );
}
