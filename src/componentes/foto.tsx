import Image from "next/image";

/** Foto do produto, ou o monograma quando ainda não há foto. */
export function Foto({ src, alt, sizes, prioridade = false, inteira = false }: {
  src: string | null; alt: string; sizes: string; prioridade?: boolean; inteira?: boolean;
}) {
  if (!src) {
    return (
      <span className="absolute inset-0 grid place-items-center font-titulo text-4xl text-cinza/50" aria-hidden>
        MH
      </span>
    );
  }
  return (
    <Image src={src} alt={alt} fill sizes={sizes} preload={prioridade}
      className={inteira ? "object-contain" : "object-cover"} />
  );
}
