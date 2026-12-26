/** Dados do salão. Os campos vazios não aparecem na loja: preencher aqui. */
export const salao = {
  nome: "Michelly Hair",
  localidade: "Charneca da Caparica",
  whatsapp: "351920810339",
  whatsappVisivel: "+351 920 810 339",
  /** Rua e número, para o levantamento. */
  morada: "",
  horario: "",
  instagram: "",
  /** Identificação legal do vendedor. */
  nomeFiscal: "",
  nif: "",
  email: "",
  /** Passar a true quando o salão estiver registado no Livro de Reclamações. */
  livroReclamacoes: false,
};

export function linkWhatsApp(texto: string) {
  return `https://wa.me/${salao.whatsapp}?text=${encodeURIComponent(texto)}`;
}
