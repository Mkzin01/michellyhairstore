"use client";

const LADO_MAXIMO = 1200;
const SUPORTADOS = ["image/jpeg", "image/png", "image/webp"];

const NAO_SUPORTADA =
  "Este formato de foto não é suportado. Usa JPG, PNG ou WebP, ou tira uma foto nova aqui.";

/** Reduz a foto no telemóvel e converte para JPG, com a orientação certa. */
export async function reduzirFoto(ficheiro: File): Promise<Blob> {
  // As fotos HEIC do iPhone são aceites se o próprio browser as souber abrir.
  const heic = /\.hei[cf]$/i.test(ficheiro.name) || /hei[cf]/.test(ficheiro.type);
  if (ficheiro.type && !SUPORTADOS.includes(ficheiro.type) && !heic) throw new Error(NAO_SUPORTADA);

  const url = URL.createObjectURL(ficheiro);
  try {
    const imagem = new Image();
    imagem.src = url;
    try { await imagem.decode(); } catch { throw new Error(NAO_SUPORTADA); }

    const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.naturalWidth, imagem.naturalHeight));
    const tela = document.createElement("canvas");
    tela.width = Math.max(1, Math.round(imagem.naturalWidth * escala));
    tela.height = Math.max(1, Math.round(imagem.naturalHeight * escala));
    const desenho = tela.getContext("2d");
    if (!desenho) throw new Error("Este browser não consegue preparar a foto.");
    desenho.fillStyle = "#fff"; // fundo branco nas imagens transparentes
    desenho.fillRect(0, 0, tela.width, tela.height);
    desenho.imageSmoothingQuality = "high";
    desenho.drawImage(imagem, 0, 0, tela.width, tela.height);

    const blob = await new Promise<Blob | null>((r) => tela.toBlob(r, "image/jpeg", 0.82));
    if (!blob) throw new Error("Não foi possível preparar a foto. Experimenta outra.");
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}
