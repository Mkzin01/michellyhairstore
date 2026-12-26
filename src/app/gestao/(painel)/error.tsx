"use client";

export default function Erro() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-xl font-semibold">Não foi possível abrir esta página</h1>
      <p className="mt-2 text-cinza">Verifica a ligação à internet e tenta outra vez.</p>
      <button type="button" className="botao mt-6" onClick={() => window.location.reload()}>Tentar outra vez</button>
    </div>
  );
}
