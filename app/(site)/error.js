"use client";

import { loja } from "@/lib/config";

export default function Erro({ retry }) {
  return (
    <div className="container pagina-aviso">
      <h1>Não foi possível abrir esta página</h1>
      <p>Tente de novo em instantes. Se preferir, fale com a loja pelo WhatsApp.</p>
      <div className="botoes">
        <button type="button" className="botao" onClick={() => retry()}>
          Tentar de novo
        </button>
        <a className="botao botao-contorno" href={loja.whatsapp.linkGeral} target="_blank" rel="noopener noreferrer">
          Falar no WhatsApp
        </a>
      </div>
    </div>
  );
}
