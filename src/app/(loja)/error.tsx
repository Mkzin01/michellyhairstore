"use client";

export default function Erro() {
  return (
    <div className="contentor py-20 text-center">
      <h1 className="font-titulo text-3xl">Não conseguimos abrir a loja</h1>
      <p className="mt-3 text-cinza">Pode ser uma falha de ligação. Tenta outra vez daqui a pouco.</p>
      <button type="button" className="botao mt-6" onClick={() => window.location.reload()}>Tentar outra vez</button>
    </div>
  );
}
