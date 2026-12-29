import { Catalogo } from "@/componentes/site/Catalogo";
import { Categorias } from "@/componentes/site/Categorias";
import { CardProduto } from "@/componentes/site/CardProduto";
import {
  ChamadaFinal,
  ChamadaPrincipal,
  ComoFunciona,
  NossaLoja,
  Perguntas,
} from "@/componentes/site/Secoes";
import { DadosEstruturados } from "@/componentes/site/DadosEstruturados";
import { loja, urlDoSite } from "@/lib/config";
import { buscarCatalogo } from "@/lib/dados";

// A página é refeita quando o admin salva; este prazo é só uma garantia.
export const revalidate = 3600;

export const metadata = { alternates: { canonical: "/" } };

const DIAS_SCHEMA = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function dadosDaLoja() {
  const site = urlDoSite();
  return {
    "@context": "https://schema.org",
    "@type": "HardwareStore",
    "@id": `${site}/#loja`,
    name: loja.nome,
    description: loja.descricao,
    url: site,
    logo: `${site}/icone-grande.png`,
    image: `${site}/compartilhamento.png`,
    telephone: "+55 88 99695-3806",
    email: loja.email,
    taxID: loja.cnpj,
    address: {
      "@type": "PostalAddress",
      streetAddress: loja.endereco.rua,
      addressLocality: loja.endereco.cidade,
      addressRegion: loja.endereco.estado,
      addressCountry: "BR",
    },
    hasMap: loja.mapa.link,
    paymentAccepted: loja.pagamentos.join(", "),
    sameAs: [loja.instagram.link],
    openingHoursSpecification: loja.horarios.flatMap((turnos, dia) =>
      turnos.map(([opens, closes]) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: `https://schema.org/${DIAS_SCHEMA[dia]}`,
        opens,
        closes,
      })),
    ),
  };
}

export default async function PaginaInicial() {
  const { categorias, produtos, erro } = await buscarCatalogo();
  const destaques = produtos.filter((p) => p.destaque);

  return (
    <>
      <DadosEstruturados dados={dadosDaLoja()} />
      <ChamadaPrincipal />
      <Categorias categorias={categorias} />
      {destaques.length > 0 && (
        <section className="secao destaques" aria-labelledby="titulo-destaques">
          <div className="container">
            <h2 id="titulo-destaques">Produtos em destaque</h2>
            <ul className="trilho" tabIndex={0} aria-labelledby="titulo-destaques">
              {destaques.map((p) => (
                <li key={p.id}>
                  <CardProduto produto={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <Catalogo categorias={categorias} produtos={produtos} erro={erro} />
      <ComoFunciona />
      <NossaLoja />
      <Perguntas />
      <ChamadaFinal />
    </>
  );
}
