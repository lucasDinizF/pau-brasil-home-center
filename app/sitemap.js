import { urlDoSite } from "@/lib/config";
import { buscarEnderecosDosProdutos } from "@/lib/dados";

export const revalidate = 3600;

export default async function sitemap() {
  const site = urlDoSite();
  const produtos = await buscarEnderecosDosProdutos();
  return [
    { url: site, changeFrequency: "weekly", priority: 1 },
    { url: `${site}/produtos`, changeFrequency: "weekly", priority: 0.9 },
    ...produtos.map((p) => ({
      url: `${site}/produtos/${p.slug}`,
      lastModified: p.atualizado_em,
      changeFrequency: "monthly",
      priority: 0.7,
    })),
  ];
}
