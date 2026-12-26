/**
 * Testes de segurança e de stock contra um Supabase LOCAL (npx supabase start).
 * Precisam de TESTE_SUPABASE_URL, TESTE_SUPABASE_PUBLISHABLE_KEY e
 * TESTE_SUPABASE_SECRET_KEY. Sem elas, são ignorados. Nunca usar em produção:
 * apagam os produtos. O limite global de pedidos por hora também conta aqui:
 * depois de várias execuções seguidas, corre "npx supabase db reset".
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

const url = process.env.TESTE_SUPABASE_URL ?? "";
const publica = process.env.TESTE_SUPABASE_PUBLISHABLE_KEY ?? "";
const secreta = process.env.TESTE_SUPABASE_SECRET_KEY ?? "";
const local = /^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(url);

const opcoes = { auth: { persistSession: false, autoRefreshToken: false } };
const letras = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const novoCodigo = () =>
  "MH-" + Array.from({ length: 5 }, () => letras[Math.floor(Math.random() * 31)]).join("");
let ip = 0;
/** Cliente anónimo com um IP próprio, para o limite não misturar testes. */
const anonimo = (origem = `10.0.${ip >> 8}.${ip++ & 255}`) =>
  createClient(url, publica, {
    ...opcoes,
    global: { headers: { "cf-connecting-ip": origem } },
  });

describe.skipIf(!local || !publica || !secreta)("base de dados", () => {
  let servico: SupabaseClient;
  let admin: SupabaseClient;
  let intruso: SupabaseClient;

  async function entrar(email: string, eAdmin: boolean) {
    const password = "palavra-passe-de-teste";
    const { data: lista } = await servico.auth.admin.listUsers();
    let id = lista.users.find((u) => u.email === email)?.id;
    if (!id) {
      const { data, error } = await servico.auth.admin.createUser({
        email, password, email_confirm: true,
      });
      if (error) throw error;
      id = data.user.id;
    }
    if (eAdmin) {
      const { error } = await servico.from("admins").upsert({ user_id: id });
      if (error) throw error;
    }
    const cliente = createClient(url, publica, opcoes);
    const { error } = await cliente.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return cliente;
  }
  async function produto(dados: Record<string, unknown> = {}) {
    const { data, error } = await admin
      .from("produtos")
      .insert({ nome: "Máscara Ação", volume: "180 g", preco: "29.90", stock: 5, ativo: true, ...dados })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  async function pedido(itens: { id: string; quantidade: number }[], extra = {}) {
    const codigo = novoCodigo();
    const { error } = await anonimo().rpc("criar_pedido", {
      p_codigo: codigo, p_cliente: "Ana", p_itens: itens, ...extra,
    });
    if (error) throw error;
    const { data } = await admin.from("pedidos").select().eq("codigo", codigo).single();
    return data;
  }
  const stock = async (id: string) =>
    (await admin.from("produtos").select("stock").eq("id", id).single()).data?.stock;
  const estado = (id: string, p_estado: string) =>
    admin.rpc("mudar_estado_pedido", { p_id: id, p_estado });

  beforeAll(async () => {
    servico = createClient(url, secreta, opcoes);
    admin = await entrar("admin@teste.local", true);
    intruso = await entrar("intruso@teste.local", false);
  });
  beforeEach(async () => {
    await admin.from("produtos").delete().not("id", "is", null);
  });

  describe("permissões", () => {
    it("o público só lê produtos ativos", async () => {
      await produto();
      await produto({ nome: "Escondido", ativo: false });
      for (const c of [anonimo(), intruso]) {
        const { data } = await c.from("produtos").select("nome");
        expect(data).toEqual([{ nome: "Máscara Ação" }]);
      }
    });

    it("ninguém fora de admins lê pedidos ou admins, nem escreve", async () => {
      const p = await produto();
      await pedido([{ id: p.id, quantidade: 1 }]);
      for (const c of [anonimo(), intruso]) {
        expect((await c.from("pedidos").select()).data ?? []).toEqual([]);
        expect((await c.from("admins").select()).data ?? []).toEqual([]);
        expect((await c.from("produtos").insert({ nome: "x" })).error).not.toBeNull();
        expect((await c.from("pedidos").insert({ codigo: novoCodigo() })).error).not.toBeNull();
        await c.from("produtos").update({ nome: "x" }).eq("id", p.id);
        await c.from("produtos").delete().eq("id", p.id);
        expect((await c.rpc("ajustar_stock", { p_id: p.id, p_delta: 1 })).error).not.toBeNull();
        expect((await c.rpc("definir_stock", { p_id: p.id, p_esperado: 5, p_novo: 9 })).error).not.toBeNull();
        expect((await c.rpc("mudar_estado_pedido", { p_id: p.id, p_estado: "confirmado" })).error).not.toBeNull();
      }
      const eu = (await intruso.auth.getUser()).data.user!.id;
      expect((await intruso.from("admins").insert({ user_id: eu })).error).not.toBeNull();
      const { data } = await admin.from("produtos").select("nome, stock").eq("id", p.id).single();
      expect(data).toEqual({ nome: "Máscara Ação", stock: 5 });
    });

    it("nem o admin escreve stock ou pedidos diretamente", async () => {
      const p = await produto();
      expect((await admin.from("produtos").update({ stock: 99 }).eq("id", p.id)).error).not.toBeNull();
      const o = await pedido([{ id: p.id, quantidade: 1 }]);
      expect((await admin.from("pedidos").update({ total: 0 }).eq("id", o.id)).error).not.toBeNull();
    });

    it("só admins enviam fotos, e só imagens até 2 MB", async () => {
      const enviar = (c: SupabaseClient, tipo: string, bytes = 10) =>
        c.storage.from("produtos").upload(`${crypto.randomUUID()}.jpg`, new Uint8Array(bytes), { contentType: tipo });
      expect((await enviar(anonimo(), "image/jpeg")).error).not.toBeNull();
      expect((await enviar(intruso, "image/jpeg")).error).not.toBeNull();
      expect((await enviar(admin, "text/html")).error).not.toBeNull();
      expect((await enviar(admin, "image/svg+xml")).error).not.toBeNull();
      expect((await enviar(admin, "image/jpeg", 2_200_000)).error).not.toBeNull();
      const boa = await enviar(admin, "image/jpeg");
      expect(boa.error).toBeNull();
      expect((await intruso.storage.from("produtos").remove([boa.data!.path])).data).toEqual([]);
      expect((await admin.storage.from("produtos").remove([boa.data!.path])).data).toHaveLength(1);
    });

    it("o registo público está fechado", async () => {
      const { error } = await anonimo().auth.signUp({ email: "novo@teste.local", password: "palavra-passe-123" });
      expect(error).not.toBeNull();
    });
  });

  describe("produtos", () => {
    it("sem preço não fica visível, e a promoção tem de ser menor", async () => {
      await expect(produto({ preco: null })).rejects.toBeTruthy();
      await expect(produto({ preco_promo: "29.90" })).rejects.toBeTruthy();
      await expect(produto({ preco: null, ativo: false })).resolves.toBeTruthy();
    });
    it("a avaliação vai de 1 a 5, de meia em meia, e só os admins a mudam", async () => {
      const p = await produto({ avaliacao: 4.5 });
      expect(p.avaliacao).toBe(4.5);
      for (const avaliacao of [0.5, 5.5, 4.3]) {
        expect((await admin.from("produtos").update({ avaliacao }).eq("id", p.id)).error).not.toBeNull();
      }
      await intruso.from("produtos").update({ avaliacao: 1 }).eq("id", p.id);
      expect((await anonimo().from("produtos").update({ avaliacao: 1 }).eq("id", p.id)).error).not.toBeNull();
      const { data } = await admin.from("produtos").select("avaliacao").eq("id", p.id).single();
      expect(data!.avaliacao).toBe(4.5);
    });
    it("cria links únicos, sem acentos e estáveis", async () => {
      const a = await produto();
      const b = await produto();
      expect([a.slug, b.slug]).toEqual(["mascara-acao-180-g", "mascara-acao-180-g-2"]);
      await admin.from("produtos").update({ nome: "Outro nome" }).eq("id", a.id);
      const { data } = await admin.from("produtos").select("slug").eq("id", a.id).single();
      expect(data!.slug).toBe(a.slug);
    });
    it("o link fica certo com acentos separados da letra", async () => {
      const p = await produto({ nome: "Máscara Ação".normalize("NFD"), volume: "300 ml" });
      expect(p.slug).toBe("mascara-acao-300-ml");
    });
  });

  describe("pedido público", () => {
    it("usa os preços da base de dados e não mexe no stock", async () => {
      const a = await produto({ preco: "29.90", preco_promo: "19.99" });
      const b = await produto({ nome: "Sérum", preco: "0.10" });
      const o = await pedido(
        [{ id: a.id, quantidade: 3 }, { id: b.id, quantidade: 3 }],
        { p_total_mensagem: "1.00", p_nota: "  olá  " });
      expect(o).toMatchObject({ total: 60.27, total_mensagem: 1, estado: "pendente", nota: "olá", cliente: "Ana" });
      expect(o.itens[0]).toMatchObject({ nome: "Máscara Ação", preco: 19.99, quantidade: 3, subtotal: 59.97 });
      expect(await stock(a.id)).toBe(5);
    });

    it("recusa dados inválidos", async () => {
      const p = await produto();
      const oculto = await produto({ nome: "Oculto", ativo: false });
      const bom = { p_codigo: novoCodigo(), p_cliente: "Ana", p_itens: [{ id: p.id, quantidade: 1 }] as unknown };
      const maus = [
        { p_codigo: "MH-0OI1L" }, { p_codigo: null }, { p_cliente: "   " }, { p_cliente: "a".repeat(81) },
        { p_nota: "a".repeat(501) }, { p_itens: [] }, { p_itens: null }, { p_itens: {} }, { p_itens: [1] },
        { p_itens: [{ id: p.id }] }, { p_itens: [{ id: "x", quantidade: 1 }] },
        ...[0, -1, 1.5, 6, 11, "1; drop"].map((quantidade) => ({ p_itens: [{ id: p.id, quantidade }] })),
        { p_itens: [{ id: p.id, quantidade: 1 }, { id: p.id, quantidade: 1 }] },
        { p_itens: [{ id: oculto.id, quantidade: 1 }] },
        { p_itens: Array.from({ length: 31 }, () => ({ id: p.id, quantidade: 1 })) },
        { p_total_mensagem: -1 }, { p_total_mensagem: "NaN" },
      ];
      for (const mau of maus) {
        const { error } = await anonimo().rpc("criar_pedido", { ...bom, ...mau });
        expect(error, JSON.stringify(mau)).not.toBeNull();
      }
      const { data } = await admin.from("pedidos").select().eq("codigo", bom.p_codigo);
      expect(data).toEqual([]);
    });

    it("repetir o mesmo código não duplica", async () => {
      const p = await produto();
      const corpo = { p_codigo: novoCodigo(), p_cliente: "Ana", p_itens: [{ id: p.id, quantidade: 1 }] };
      const c = anonimo();
      const r = await Promise.all([1, 2, 3].map(() => c.rpc("criar_pedido", corpo)));
      expect(r.every((x) => !x.error)).toBe(true);
      expect((await admin.from("pedidos").select().eq("codigo", corpo.p_codigo)).data).toHaveLength(1);
    });

    it("limita pedidos seguidos da mesma origem, mesmo em simultâneo", async () => {
      const p = await produto();
      const c = anonimo(`teste-${Math.random()}`);
      const r = await Promise.all(Array.from({ length: 12 }, () =>
        c.rpc("criar_pedido", { p_codigo: novoCodigo(), p_cliente: "Ana", p_itens: [{ id: p.id, quantidade: 1 }] })));
      expect(r.filter((x) => !x.error)).toHaveLength(8);
      expect(r.find((x) => x.error)!.error!.message).toMatch(/Demasiados pedidos/);
    });
  });

  describe("estados e stock", () => {
    it("confirmar desconta, cancelar devolve, cancelado não reabre", async () => {
      const p = await produto();
      const o = await pedido([{ id: p.id, quantidade: 2 }]);
      expect((await estado(o.id, "levantado")).error).not.toBeNull();
      expect((await estado(o.id, "confirmado")).error).toBeNull();
      expect(await stock(p.id)).toBe(3);
      expect((await estado(o.id, "confirmado")).error).not.toBeNull();
      expect((await estado(o.id, "levantado")).error).toBeNull();
      expect(await stock(p.id)).toBe(3);
      expect((await estado(o.id, "cancelado")).error).toBeNull();
      expect(await stock(p.id)).toBe(5);
      expect((await estado(o.id, "confirmado")).error).not.toBeNull();
      expect((await estado(o.id, "cancelado")).error).not.toBeNull();
      expect(await stock(p.id)).toBe(5);
    });

    it("cancelar um pedido por confirmar não mexe no stock", async () => {
      const p = await produto();
      const o = await pedido([{ id: p.id, quantidade: 2 }]);
      await estado(o.id, "cancelado");
      expect(await stock(p.id)).toBe(5);
    });

    it("se faltar um produto, nada é descontado", async () => {
      const a = await produto();
      const b = await produto({ nome: "Sérum", stock: 2 });
      const o = await pedido([{ id: a.id, quantidade: 2 }, { id: b.id, quantidade: 2 }]);
      await admin.rpc("ajustar_stock", { p_id: b.id, p_delta: -1 });
      const { error } = await estado(o.id, "confirmado");
      expect(error!.code).toBe("P0001");
      expect(error!.message).toContain("Sérum 180 g (pedido: 2, há: 1)");
      expect(await stock(a.id)).toBe(5);
      await admin.from("produtos").delete().eq("id", b.id);
      expect((await estado(o.id, "confirmado")).error!.message).toContain("há: 0");
      expect(await stock(a.id)).toBe(5);
    });

    it("confirmações em simultâneo nunca vendem a mais", async () => {
      const a = await produto({ stock: 3 });
      const b = await produto({ nome: "B", stock: 3 });
      const pedidos = [];
      for (let i = 0; i < 6; i++) {
        const itens = [{ id: a.id, quantidade: 1 }, { id: b.id, quantidade: 1 }];
        pedidos.push(await pedido(i % 2 ? itens : itens.reverse()));
      }
      const r = await Promise.all(pedidos.map((o) => estado(o.id, "confirmado")));
      expect(r.filter((x) => !x.error)).toHaveLength(3);
      expect(r.filter((x) => x.error).every((x) => x.error!.code === "P0001")).toBe(true);
      expect([await stock(a.id), await stock(b.id)]).toEqual([0, 0]);
    });

    it("o mesmo pedido confirmado duas vezes ao mesmo tempo desconta uma vez", async () => {
      const p = await produto();
      const o = await pedido([{ id: p.id, quantidade: 1 }]);
      const r = await Promise.all([1, 2, 3].map(() => estado(o.id, "confirmado")));
      expect(r.filter((x) => !x.error)).toHaveLength(1);
      expect(await stock(p.id)).toBe(4);
    });

    it("− e + somam em simultâneo e nunca ficam negativos", async () => {
      const p = await produto({ stock: 5 });
      await Promise.all(Array.from({ length: 10 }, () => admin.rpc("ajustar_stock", { p_id: p.id, p_delta: 1 })));
      expect(await stock(p.id)).toBe(15);
      const r = await Promise.all(Array.from({ length: 20 }, () => admin.rpc("ajustar_stock", { p_id: p.id, p_delta: -1 })));
      expect(r.filter((x) => !x.error)).toHaveLength(15);
      expect(await stock(p.id)).toBe(0);
    });

    it("definir o stock falha se tiver mudado entretanto", async () => {
      const p = await produto({ stock: 5 });
      await admin.rpc("ajustar_stock", { p_id: p.id, p_delta: -1 });
      expect((await admin.rpc("definir_stock", { p_id: p.id, p_esperado: 5, p_novo: 20 })).error!.message).toContain("agora há 4");
      expect((await admin.rpc("definir_stock", { p_id: p.id, p_esperado: 4, p_novo: 20 })).data).toBe(20);
    });
  });
});
