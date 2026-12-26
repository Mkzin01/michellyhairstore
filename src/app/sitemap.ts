import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { listarProdutosLoja } from "@/lib/supabase/publico";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const produtos = await listarProdutosLoja();
  return [
    { url: siteUrl },
    ...produtos.map((p) => ({ url: `${siteUrl}/produto/${p.slug}` })),
  ];
}
