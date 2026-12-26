import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <div className="contentor py-20 text-center">
      <h1 className="font-titulo text-3xl">Este produto já não está na loja</h1>
      <p className="mt-3 text-cinza">Pode ter mudado de link ou sido retirado.</p>
      <Link href="/" className="botao mt-6">Ver todos os produtos</Link>
    </div>
  );
}
