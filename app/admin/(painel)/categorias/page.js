import { GerenciarCategorias } from "@/componentes/admin/GerenciarCategorias";
import { exigirAdminNaPagina } from "@/lib/admin";
import { buscarTudo } from "@/lib/dados";

export const metadata = { title: "Categorias" };

export default async function PaginaCategorias() {
  const { supabase } = await exigirAdminNaPagina();
  const categorias = await buscarTudo(() =>
    supabase
      .from("categorias")
      .select("id, nome, icone, produtos(count)")
      .order("ordem")
      .order("nome")
      .order("id"),
  );
  return (
    <GerenciarCategorias
      categorias={categorias.map((c) => ({ id: c.id, nome: c.nome, icone: c.icone, total: c.produtos[0].count }))}
    />
  );
}
