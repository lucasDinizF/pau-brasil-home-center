import { Catalogo } from "@/componentes/site/Catalogo";
import { buscarCatalogo } from "@/lib/dados";

export const revalidate = 3600;

export const metadata = {
  title: "Produtos",
  description:
    "Veja os produtos da Pau Brasil Home Center por categoria, monte sua lista e peça o orçamento pelo WhatsApp.",
  alternates: { canonical: "/produtos" },
};

export default async function PaginaDeProdutos() {
  return <Catalogo {...await buscarCatalogo()} pagina />;
}
