"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { linkDeOrcamento } from "@/lib/whatsapp";
import { BotaoWhatsApp } from "./BotaoWhatsApp";
import { adicionarComAviso } from "./PainelLista";
import { Quantidade } from "./Quantidade";

export function ComprarProduto({ produto }) {
  const [quantidade, setQuantidade] = useState(1);
  return (
    <div className="comprar">
      <div className="comprar-quantidade">
        <span aria-hidden>Quantidade</span>
        <Quantidade valor={quantidade} unidade={produto.unidade} rotulo="Quantidade" aoMudar={setQuantidade} />
      </div>
      <div className="botoes">
        <BotaoWhatsApp href={linkDeOrcamento([{ ...produto, quantidade }])}>Pedir orçamento</BotaoWhatsApp>
        <button type="button" className="botao botao-contorno" onClick={() => adicionarComAviso(produto, quantidade)}>
          <Plus size={18} aria-hidden />
          Adicionar à lista
        </button>
      </div>
    </div>
  );
}
