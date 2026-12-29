import "server-only";
import { cache } from "react";
import { avisarChavesFaltando } from "./supabase/ambiente";
import { clientePublico } from "./supabase/publico";
import { urlDaFoto } from "./fotos";
import { resumir } from "./texto";

const POR_LOTE = 1000; // limite de linhas por consulta no Supabase
const CAMPOS_DO_CARD =
  "id, nome, slug, descricao, medidas, unidade, selo, destaque, categoria_id, fotos(caminho, ordem)";

// "Viga 2 m" vem antes de "Viga 10 m".
const ordemNatural = new Intl.Collator("pt-BR", { numeric: true });

const VAZIO = { categorias: [], produtos: [], erro: false };

// Mostradas só enquanto as chaves não são preenchidas. Depois disso, valem as
// categorias cadastradas no admin (as mesmas são criadas pelo schema.sql).
const CATEGORIAS_INICIAIS = [
  ["Madeiras", "madeiras", "madeira"],
  ["Chapas", "chapas", "chapa"],
  ["Portas", "portas", "porta"],
  ["Janelas", "janelas", "janela"],
  ["Telhado", "telhado", "telhado"],
  ["Ferragens", "ferragens", "ferragem"],
  ["Acabamentos", "acabamentos", "acabamento"],
  ["Vedação", "vedacao", "vedacao"],
].map(([nome, slug, icone]) => ({ id: slug, nome, slug, icone }));

/**
 * No site publicado, o erro é repassado: o Next.js mantém no ar a última versão
 * boa da página. No build e no desenvolvimento, a página abre com um aviso.
 */
function tratarErro(error) {
  console.error("[Supabase] Falha ao ler o catálogo:", error.message);
  const publicado =
    process.env.NODE_ENV === "production" &&
    process.env.NEXT_PHASE !== "phase-production-build";
  if (publicado) throw new Error("Falha ao ler o catálogo");
}

/** Busca todas as linhas, em lotes. */
export async function buscarTudo(consulta) {
  const linhas = [];
  for (;;) {
    const { data, error } = await consulta().range(linhas.length, linhas.length + POR_LOTE - 1);
    if (error) throw error;
    linhas.push(...data);
    if (data.length < POR_LOTE) return linhas;
  }
}

const paraCard = (p) => ({
  id: p.id,
  nome: p.nome,
  slug: p.slug,
  resumo: resumir(p.descricao),
  medidas: p.medidas,
  unidade: p.unidade,
  selo: p.selo,
  destaque: p.destaque,
  categoriaId: p.categoria_id,
  foto: p.fotos[0] ? urlDaFoto(p.fotos[0].caminho) : null,
});

/** Categorias e produtos ativos, já no formato usado pelos cards. */
export const buscarCatalogo = cache(async () => {
  avisarChavesFaltando();
  const supabase = clientePublico();
  if (!supabase) return { ...VAZIO, categorias: CATEGORIAS_INICIAIS };

  try {
    const [categorias, produtos] = await Promise.all([
      buscarTudo(() =>
        supabase.from("categorias").select("id, nome, slug, icone").order("ordem").order("nome").order("id"),
      ),
      buscarTudo(() =>
        supabase
          .from("produtos")
          .select(CAMPOS_DO_CARD)
          .eq("ativo", true)
          .order("id")
          .order("ordem", { referencedTable: "fotos" }),
      ),
    ]);
    produtos.sort((a, b) => ordemNatural.compare(a.nome, b.nome));
    return { categorias, produtos: produtos.map(paraCard), erro: false };
  } catch (error) {
    tratarErro(error);
    return { ...VAZIO, erro: true };
  }
});

/** Um produto ativo com fotos, categoria e outros da mesma categoria. */
export const buscarProduto = cache(async (slug) => {
  const supabase = clientePublico();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("produtos")
    .select(
      "id, nome, slug, descricao, medidas, unidade, selo, categoria_id, atualizado_em, categorias(nome, slug), fotos(id, caminho, ordem)",
    )
    .eq("slug", slug)
    .eq("ativo", true)
    .order("ordem", { referencedTable: "fotos" })
    .maybeSingle();

  if (error) {
    console.error("[Supabase] Falha ao ler o produto:", error.message);
    throw new Error("Falha ao ler o produto");
  }
  if (!data) return null;

  const { data: outros } = await supabase
    .from("produtos")
    .select(CAMPOS_DO_CARD)
    .eq("ativo", true)
    .eq("categoria_id", data.categoria_id)
    .neq("id", data.id)
    .order("destaque", { ascending: false })
    .order("nome")
    .order("ordem", { referencedTable: "fotos" })
    .limit(4);

  return {
    ...data,
    categoria: data.categorias,
    fotos: data.fotos.map((f) => ({ id: f.id, url: urlDaFoto(f.caminho) })),
    outros: (outros ?? []).map(paraCard),
  };
});

export async function buscarEnderecosDosProdutos() {
  const supabase = clientePublico();
  if (!supabase) return [];
  try {
    return await buscarTudo(() =>
      supabase.from("produtos").select("slug, atualizado_em").eq("ativo", true).order("id"),
    );
  } catch (error) {
    tratarErro(error);
    return [];
  }
}
