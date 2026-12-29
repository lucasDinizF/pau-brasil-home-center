import { notFound } from "next/navigation";
import { FormularioProduto } from "@/componentes/admin/FormularioProduto";
import { exigirAdminNaPagina } from "@/lib/admin";
import { buscarTudo } from "@/lib/dados";
import { urlDaFoto } from "@/lib/fotos";
import { ehUuid } from "@/lib/validacao";

export const metadata = { title: "Editar produto" };

export default async function PaginaEditarProduto({ params }) {
  const { supabase } = await exigirAdminNaPagina();
  const { id } = await params;
  if (!ehUuid(id)) notFound();

  const [{ data: produto, error }, categorias] = await Promise.all([
    supabase
      .from("produtos")
      .select("id, nome, categoria_id, descricao, medidas, unidade, selo, destaque, ativo, fotos(caminho, ordem)")
      .eq("id", id)
      .order("ordem", { referencedTable: "fotos" })
      .maybeSingle(),
    buscarTudo(() => supabase.from("categorias").select("id, nome").order("ordem").order("nome").order("id")),
  ]);
  if (error) throw new Error(error.message);
  if (!produto) notFound();

  const { fotos, ...dados } = produto;
  return (
    <>
      <h1>Editar produto</h1>
      <FormularioProduto
        id={id}
        categorias={categorias}
        inicial={dados}
        fotosIniciais={fotos.map((f) => ({ caminho: f.caminho, url: urlDaFoto(f.caminho) }))}
      />
    </>
  );
}
