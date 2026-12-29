import Link from "next/link";
import { Plus } from "lucide-react";
import { ListaProdutos } from "@/componentes/admin/ListaProdutos";
import { exigirAdminNaPagina } from "@/lib/admin";
import { buscarTudo } from "@/lib/dados";
import { urlDaFoto } from "@/lib/fotos";

export const metadata = { title: "Produtos" };

export default async function PaginaProdutos() {
  const { supabase } = await exigirAdminNaPagina();
  const [produtos, categorias] = await Promise.all([
    buscarTudo(() =>
      supabase
        .from("produtos")
        .select("id, nome, medidas, destaque, ativo, categoria_id, categorias(nome), fotos(caminho, ordem)")
        .order("criado_em", { ascending: false })
        .order("id")
        .order("ordem", { referencedTable: "fotos" }),
    ),
    buscarTudo(() => supabase.from("categorias").select("id, nome").order("ordem").order("nome").order("id")),
  ]);

  return (
    <>
      <div className="admin-titulo">
        <h1>Produtos</h1>
        <Link className="botao" href="/admin/produtos/novo">
          <Plus size={20} aria-hidden />
          Novo produto
        </Link>
      </div>
      <ListaProdutos
        categorias={categorias}
        produtos={produtos.map((p) => ({
          id: p.id,
          nome: p.nome,
          medidas: p.medidas,
          destaque: p.destaque,
          ativo: p.ativo,
          categoriaId: p.categoria_id,
          categoria: p.categorias.nome,
          foto: p.fotos[0] ? urlDaFoto(p.fotos[0].caminho) : null,
        }))}
      />
    </>
  );
}
