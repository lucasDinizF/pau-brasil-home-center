import { AvisoRapido } from "@/componentes/AvisoRapido";
import { Cabecalho } from "@/componentes/site/Cabecalho";
import { PainelLista } from "@/componentes/site/PainelLista";
import { Rodape } from "@/componentes/site/Rodape";
import { IconeWhatsApp } from "@/componentes/Icones";
import { loja } from "@/lib/config";

export default function LayoutDoSite({ children }) {
  return (
    <>
      <a className="pular" href="#conteudo">
        Ir para o conteúdo
      </a>
      <Cabecalho />
      <main id="conteudo" tabIndex={-1}>
        {children}
      </main>
      <Rodape />
      <aside aria-label="Contato rápido">
        <a
          className="whats-flutuante"
          href={loja.whatsapp.linkGeral}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Falar com a loja no WhatsApp"
        >
          <IconeWhatsApp size={30} />
        </a>
      </aside>
      <PainelLista />
      <AvisoRapido />
    </>
  );
}
