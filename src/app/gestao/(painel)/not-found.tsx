import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-xl font-semibold">Este produto já não existe</h1>
      <Link href="/gestao/produtos" className="botao mt-6">Ver produtos</Link>
    </div>
  );
}
