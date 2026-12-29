import Link from "next/link";
import { BotaoWhatsApp } from "@/componentes/site/BotaoWhatsApp";

export default function ProdutoNaoEncontrado() {
  return (
    <div className="container pagina-aviso">
      <h1>Produto não encontrado</h1>
      <p>Ele pode ter saído do catálogo. Veja os outros produtos ou pergunte à loja.</p>
      <div className="botoes">
        <Link className="botao" href="/#produtos">
          Ver produtos
        </Link>
        <BotaoWhatsApp contorno>Perguntar no WhatsApp</BotaoWhatsApp>
      </div>
    </div>
  );
}
