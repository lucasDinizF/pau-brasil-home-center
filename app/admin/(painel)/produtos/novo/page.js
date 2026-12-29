import { randomUUID } from "node:crypto";
import { FormularioProduto } from "@/componentes/admin/FormularioProduto";
import { exigirAdminNaPagina } from "@/lib/admin";
import { buscarTudo } from "@/lib/dados";

export const metadata = { title: "Novo produto" };

export default async function PaginaNovoProduto() {
  const { supabase } = await exigirAdminNaPagina();
  const categorias = await buscarTudo(() =>
    supabase.from("categorias").select("id, nome").order("ordem").order("nome").order("id"),
  );
  return (
    <>
      <h1>Novo produto</h1>
      {/* O id nasce aqui para as fotos já subirem na pasta do produto. */}
      <FormularioProduto id={randomUUID()} categorias={categorias} novo />
    </>
  );
}
