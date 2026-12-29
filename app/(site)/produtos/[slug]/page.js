import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { CardProduto } from "@/componentes/site/CardProduto";
import { ComprarProduto } from "@/componentes/site/ComprarProduto";
import { DadosEstruturados } from "@/componentes/site/DadosEstruturados";
import { Galeria } from "@/componentes/site/Galeria";
import { urlDoSite } from "@/lib/config";
import { buscarProduto } from "@/lib/dados";
import { SELOS } from "@/lib/opcoes";
import { resumir } from "@/lib/texto";

export const revalidate = 3600;

// Cada página é criada na primeira visita e fica guardada até o produto mudar.
export const generateStaticParams = async () => [];

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const produto = await buscarProduto(slug);
  if (!produto) return { title: "Produto não encontrado", robots: { index: false } };

  const medidas = produto.medidas ? ` (${produto.medidas})` : "";
  const description =
    resumir(produto.descricao, 155) ||
    `${produto.nome}${medidas}. Peça o orçamento pelo WhatsApp da Pau Brasil Home Center, em Sobral - CE.`;
  return {
    title: produto.nome,
    description,
    alternates: { canonical: `/produtos/${produto.slug}` },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      title: produto.nome,
      description,
      url: `/produtos/${produto.slug}`,
      images: [produto.fotos[0]?.url ?? "/compartilhamento.png"],
    },
  };
}

export default async function PaginaDoProduto({ params }) {
  const { slug } = await params;
  const produto = await buscarProduto(slug);
  if (!produto) notFound();

  const { categoria } = produto;
  const linkCategoria = `/produtos?categoria=${categoria.slug}`;
  const site = urlDoSite();

  return (
    <div className="container pagina-produto">
      <DadosEstruturados
        dados={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Início", item: site },
            { "@type": "ListItem", position: 2, name: categoria.nome, item: `${site}/produtos?categoria=${categoria.slug}` },
            { "@type": "ListItem", position: 3, name: produto.nome },
          ],
        }}
      />
      <nav aria-label="Você está em" className="trilha">
        <ol>
          <li>
            <Link href="/produtos">Produtos</Link>
            <ChevronRight size={16} aria-hidden />
          </li>
          <li>
            <Link href={linkCategoria}>{categoria.nome}</Link>
            <ChevronRight size={16} aria-hidden />
          </li>
          <li aria-current="page">{produto.nome}</li>
        </ol>
      </nav>

      <div className="produto">
        <Galeria key={produto.id} fotos={produto.fotos} nome={produto.nome} />
        <div className="produto-info">
          {produto.selo && <span className={`selo selo-${produto.selo}`}>{SELOS[produto.selo]}</span>}
          <h1>{produto.nome}</h1>
          <dl className="ficha">
            <div>
              <dt>Categoria</dt>
              <dd>
                <Link href={linkCategoria}>{categoria.nome}</Link>
              </dd>
            </div>
            {produto.medidas && (
              <div>
                <dt>Medidas</dt>
                <dd>{produto.medidas}</dd>
              </div>
            )}
            <div>
              <dt>Vendido por</dt>
              <dd>{produto.unidade}</dd>
            </div>
          </dl>
          <ComprarProduto
            key={produto.id}
            produto={{
              id: produto.id,
              slug: produto.slug,
              nome: produto.nome,
              medidas: produto.medidas,
              unidade: produto.unidade,
              foto: produto.fotos[0]?.url ?? null,
            }}
          />
          {produto.descricao && (
            <section className="descricao" aria-labelledby="titulo-descricao">
              <h2 id="titulo-descricao">Descrição</h2>
              <p>{produto.descricao}</p>
            </section>
          )}
        </div>
      </div>

      {produto.outros.length > 0 && (
        <section className="outros" aria-labelledby="titulo-outros">
          <h2 id="titulo-outros">Outros produtos em {categoria.nome}</h2>
          <ul className="grade-produtos">
            {produto.outros.map((p) => (
              <li key={p.id}>
                <CardProduto produto={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
