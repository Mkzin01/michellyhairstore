/** Nome em texto, até haver o ficheiro do logótipo. */
export function Marca() {
  return (
    <span className="inline-flex flex-col items-center font-titulo leading-none" translate="no">
      <span className="-mr-[0.18em] text-xl tracking-[0.18em]">
        MICHELLY
      </span>
      <span className="mt-1 flex w-full items-center gap-2 text-[0.625rem] tracking-[0.3em]">
        <span className="h-px flex-1 bg-current" />
        <span className="-mr-[0.3em]">HAIR</span>
        <span className="ml-[0.3em] h-px flex-1 bg-current" />
      </span>
    </span>
  );
}
