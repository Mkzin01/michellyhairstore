/** Sem acentos nem maiúsculas: "Máscara" -> "mascara". */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

/** Verdadeiro se todas as palavras da pesquisa aparecerem nos campos. */
export function corresponde(pesquisa: string, campos: string[]): boolean {
  const alvo = normalizar(campos.join(" "));
  return normalizar(pesquisa).split(/\s+/).every((palavra) => alvo.includes(palavra));
}
