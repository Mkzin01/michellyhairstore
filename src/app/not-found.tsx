import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <main className="contentor py-20 text-center">
      <h1 className="font-titulo text-3xl">Página não encontrada</h1>
      <Link href="/" className="botao mt-6">Ir para a loja</Link>
    </main>
  );
}
