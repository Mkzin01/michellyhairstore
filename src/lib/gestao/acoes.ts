"use server";

import { revalidatePath } from "next/cache";
import { lerPreco, paraNumeric } from "../precos";
import { NOTAS, TIPOS } from "../produtos";
import { exigirAdmin } from "./acesso";
import { explicar, type Resultado } from "./resultado";
import { eEstado, ESTADOS } from "./tipos";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const INVALIDO: Resultado = { ok: false, erro: "Dados inválidos. Atualiza a página." };
const atualizarLoja = () => revalidatePath("/", "layout");

/** Confirma pelo conteúdo que é mesmo uma imagem, e não só pelo nome. */
function tipoDeImagem(b: Uint8Array): "jpeg" | "png" | "webp" | null {
  const ascii = (de: number, ate: number) => String.fromCharCode(...b.subarray(de, ate));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (b[0] === 0x89 && ascii(1, 4) === "PNG") return "png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

export async function guardarProduto(f: FormData): Promise<Resultado> {
  const supabase = await exigirAdmin();
  const texto = (campo: string) => {
    const v = f.get(campo);
    return typeof v === "string" ? v.replace(/\r\n/g, "\n").trim() : "";
  };
  const erro = (mensagem: string): Resultado => ({ ok: false, erro: mensagem });

  const id = texto("id");
  if (id && !UUID.test(id)) return INVALIDO;

  const nome = texto("nome");
  if (!nome) return erro("Escreve o nome do produto.");
  const tipo = texto("tipo");
  if (!TIPOS.some((t) => t === tipo)) return erro("Escolhe o tipo de produto.");
  const preco = lerPreco(texto("preco"));
  if (preco === undefined) return erro("O preço não está bem escrito. Exemplo: 29,90");
  const promo = lerPreco(texto("preco_promo"));
  if (promo === undefined) return erro("O preço em promoção não está bem escrito. Exemplo: 24,90");
  if (promo !== null && (preco === null || promo >= preco)) {
    return erro("O preço em promoção tem de ser mais baixo do que o preço normal.");
  }
  const ativo = f.get("ativo") === "on";
  if (ativo && preco === null) return erro("Põe um preço antes de mostrar este produto na loja.");
  const inteiro = (campo: string) => (/^\d{1,5}$/.test(texto(campo)) ? Number(texto(campo)) : null);
  const minimo = inteiro("minimo");
  if (minimo === null) return erro("O stock mínimo tem de ser um número, por exemplo 2.");

  const nota = texto("avaliacao");
  const avaliacao = nota ? Number(nota) : null;
  if (avaliacao !== null && !NOTAS.includes(avaliacao)) return erro("Escolhe uma avaliação entre 1 e 5 estrelas.");

  const dados = {
    nome, tipo, minimo, ativo, avaliacao,
    linha: texto("linha"), volume: texto("volume"),
    preco: preco === null ? null : paraNumeric(preco),
    preco_promo: promo === null ? null : paraNumeric(promo),
    descricao: texto("descricao"), indicado: texto("indicado"), modo_uso: texto("modo_uso"),
    destaque: f.get("destaque") === "on",
  };

  let fotoAntiga: string | null = null;
  if (id) {
    const { data, error } = await supabase.from("produtos").select("foto").eq("id", id).maybeSingle();
    if (error) return erro(explicar(error));
    if (!data) return erro("Este produto já não existe.");
    fotoAntiga = data.foto as string | null;
  }

  // `foto` só muda se vier uma nova ou se pedirem para a tirar.
  let mudancaFoto: { foto?: string | null } = f.get("tirar_foto") === "sim" ? { foto: null } : {};
  const ficheiro = f.get("foto");
  const fotos = supabase.storage.from("produtos");
  if (ficheiro instanceof File && ficheiro.size > 0) {
    if (ficheiro.size > 2 * 1024 * 1024) return erro("A foto é demasiado grande (máximo 2 MB).");
    const bytes = new Uint8Array(await ficheiro.arrayBuffer());
    const formato = tipoDeImagem(bytes);
    if (!formato) return erro("Este ficheiro não é uma foto suportada. Usa JPG, PNG ou WebP.");
    const caminho = `${crypto.randomUUID()}.${formato === "jpeg" ? "jpg" : formato}`;
    const { error } = await fotos.upload(caminho, bytes, {
      contentType: `image/${formato}`, cacheControl: "31536000",
    });
    if (error) {
      console.error("Envio da foto:", error.message);
      return erro("Não foi possível enviar a foto. Tenta outra vez.");
    }
    mudancaFoto = { foto: caminho };
  }

  // O stock só é escrito ao criar. Ao editar, muda pelos botões próprios.
  let resposta;
  if (id) {
    resposta = await supabase.from("produtos").update({ ...dados, ...mudancaFoto }).eq("id", id).select("id");
  } else {
    const stock = inteiro("stock");
    resposta = stock === null
      ? { data: null, error: { code: "P0001", message: "O stock tem de ser um número, por exemplo 0." } }
      : await supabase.from("produtos").insert({ ...dados, ...mudancaFoto, stock }).select("id");
  }
  if (resposta.error || !resposta.data?.length) {
    if (mudancaFoto.foto) await fotos.remove([mudancaFoto.foto]);
    return erro(resposta.error ? explicar(resposta.error) : "Este produto já não existe.");
  }
  if (fotoAntiga && "foto" in mudancaFoto) await fotos.remove([fotoAntiga]);
  atualizarLoja();
  return { ok: true, mensagem: id ? "Alterações guardadas." : "Produto criado." };
}

export async function mostrarProduto(id: string, ativo: boolean): Promise<Resultado> {
  const supabase = await exigirAdmin();
  if (!UUID.test(id) || typeof ativo !== "boolean") return INVALIDO;
  const { data, error } = await supabase.from("produtos").update({ ativo }).eq("id", id).select("id");
  if (error) return { ok: false, erro: explicar(error) };
  if (!data.length) return { ok: false, erro: "Este produto já não existe." };
  atualizarLoja();
  return { ok: true, mensagem: ativo ? "O produto está visível na loja." : "O produto ficou escondido." };
}

export async function apagarProduto(id: string): Promise<Resultado> {
  const supabase = await exigirAdmin();
  if (!UUID.test(id)) return INVALIDO;
  const { data, error } = await supabase.from("produtos").delete().eq("id", id).select("foto");
  if (error) return { ok: false, erro: explicar(error) };
  const foto = data[0]?.foto as string | null | undefined;
  if (foto) await supabase.storage.from("produtos").remove([foto]);
  atualizarLoja();
  return { ok: true, mensagem: "Produto apagado." };
}

export async function mudarEstado(id: string, estado: string): Promise<Resultado> {
  const supabase = await exigirAdmin();
  if (!UUID.test(id) || !eEstado(estado)) return INVALIDO;
  const { error } = await supabase.rpc("mudar_estado_pedido", { p_id: id, p_estado: estado });
  atualizarLoja(); // também em caso de erro, para a lista mostrar o estado real
  if (error) return { ok: false, erro: explicar(error) };
  return { ok: true, mensagem: `Pedido: ${ESTADOS[estado].toLowerCase()}.` };
}
