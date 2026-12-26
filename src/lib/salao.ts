/** Dados do salão. Os campos vazios não aparecem na loja: preencher aqui. */
export const salao = {
  nome: "Michelly Hair",
  /** Nome da loja online, como está no logótipo. */
  loja: "Michelly Store",
  localidade: "Charneca da Caparica",
  whatsapp: "351920810339",
  whatsappVisivel: "+351 920 810 339",
  /** Rua e número, para o levantamento. */
  morada: "Largo Fernanda Alves 4A",
  horario: "",
  instagram: "https://www.instagram.com/michellyhair.pt/",
  /** Identificação legal do vendedor. */
  nomeFiscal: "",
  nif: "",
  email: "",
  livroReclamacoes: true,
};

/** Pesquisa a morada no Google Maps. */
export const linkMapa = "https://www.google.com/maps/search/?api=1&query="
  + encodeURIComponent(`${salao.nome}, ${salao.morada}, ${salao.localidade}`);

export function linkWhatsApp(texto: string) {
  return `https://wa.me/${salao.whatsapp}?text=${encodeURIComponent(texto)}`;
}
