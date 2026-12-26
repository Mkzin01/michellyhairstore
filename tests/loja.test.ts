import { describe, expect, it } from "vitest";
import { gerarCodigo, mensagemPedido, totalDe } from "@/lib/pedido";
import { formatarPreco, lerPreco, paraCentimos, paraNumeric } from "@/lib/precos";
import { ordenar, type ProdutoLoja } from "@/lib/produtos";
import { linkWhatsApp } from "@/lib/salao";
import { corresponde } from "@/lib/texto";

describe("preços", () => {
  it.each([
    ["29,90", 2990], ["29.90", 2990], ["29", 2900], ["29,9", 2990], [" 29,90 € ", 2990],
    ["1.299,00", 129900], ["1.299", 129900], ["0,05", 5],
  ])("lê %s", (texto, centimos) => expect(lerPreco(texto)).toBe(centimos));
  it.each(["abc", "-5", "0", "29,999", "1,2,3", "1.29.9", "1e3", "NaN"])(
    "recusa %s", (texto) => expect(lerPreco(texto)).toBeUndefined());
  it("vazio é sem preço", () => expect(lerPreco("  ")).toBeNull());
  it("não perde cêntimos", () => {
    for (let c = 1; c < 100_000; c++) expect(paraCentimos(Number(paraNumeric(c)))).toBe(c);
    expect(totalDe([{ preco: 1999, quantidade: 3 }, { preco: 10, quantidade: 3 }])).toBe(6027);
    expect(formatarPreco(5)).toBe("0,05\u00a0€");
  });
});

describe("pesquisa", () => {
  it("ignora acentos, maiúsculas e a ordem das palavras", () => {
    expect(corresponde("MASCARA", ["Máscara Ação"])).toBe(true);
    expect(corresponde("acao máscara", ["Máscara Ação"])).toBe(true);
    expect(corresponde("sérum", ["Serum"])).toBe(true);
    expect(corresponde("óleo", ["Máscara"])).toBe(false);
    expect(corresponde("  ", ["Máscara"])).toBe(true);
  });
});

it("esgotados ficam sempre no fim", () => {
  const p = (id: string, preco: number, stock: number, destaque = false) =>
    ({ id, preco, stock, destaque }) as ProdutoLoja;
  const lista = [p("a", 300, 0, true), p("b", 200, 1), p("c", 100, 1, true), p("d", 50, 0)];
  const ids = (o: Parameters<typeof ordenar>[1]) => ordenar(lista, o).map((x) => x.id).join("");
  expect([ids("destaque"), ids("preco-asc"), ids("preco-desc")]).toEqual(["cbad", "cbda", "bcad"]);
});

describe("mensagem do pedido", () => {
  const itens = [
    { nome: "Máscara", volume: "180 g", preco: 2990, quantidade: 2 },
    { nome: "Kit", volume: "", preco: 5000, quantidade: 1 },
  ];
  it("segue o texto combinado", () => {
    expect(mensagemPedido({ codigo: "MH-7KD2P", itens, nome: " Ana  Silva ", nota: " Sábado " })).toBe(
`Olá Michelly! Quero fazer este pedido na loja:

*Pedido MH-7KD2P*
• 2x Máscara 180 g - 59,80 €
• 1x Kit - 50,00 €

*Total: 109,80 €*
Levantamento no salão
Nome: Ana Silva
Nota: Sábado`);
  });
  it("sem nota não mostra a linha, e o link é válido", () => {
    const texto = mensagemPedido({ codigo: "MH-7KD2P", itens, nome: "Ana & Zé #1", nota: " " });
    expect(texto).not.toContain("Nota:");
    const url = new URL(linkWhatsApp(texto));
    expect(url.origin + url.pathname).toBe("https://wa.me/351920810339");
    expect(url.searchParams.get("text")).toBe(texto);
  });
  it("gera códigos no formato que a base de dados aceita", () => {
    for (let i = 0; i < 500; i++) expect(gerarCodigo()).toMatch(/^MH-[2-9A-HJ-NP-Z]{5}$/);
  });
});
