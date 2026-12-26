import { Marca } from "../marca";

export function EcraAcesso({ titulo, texto, children }: {
  titulo: string; texto?: string; children: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col px-5 pt-14 pb-10">
      <div><Marca /></div>
      <h1 className="mt-12 text-2xl font-semibold">{titulo}</h1>
      {texto && <p className="mt-2 text-cinza">{texto}</p>}
      <div className="mt-6">{children}</div>
    </main>
  );
}
