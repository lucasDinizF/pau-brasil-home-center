"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Trash2, X } from "lucide-react";
import { avisar } from "@/componentes/AvisoRapido";
import {
  adicionarItem,
  limparLista,
  mudarObservacao,
  mudarQuantidade,
  removerItem,
  useLista,
} from "@/lib/lista";
import { linkDeOrcamento } from "@/lib/whatsapp";
import { BotaoWhatsApp } from "./BotaoWhatsApp";
import { FotoProduto } from "./CardProduto";
import { Quantidade } from "./Quantidade";

const EVENTO = "abrir-lista";
export const abrirLista = () => window.dispatchEvent(new Event(EVENTO));

export function adicionarComAviso(produto, quantidade) {
  adicionarItem(produto, quantidade);
  avisar("Adicionado à lista", { acao: { texto: "Ver lista", aoClicar: abrirLista } });
}

export function PainelLista() {
  const { itens, observacao } = useLista();
  const [confirmando, setConfirmando] = useState(false);
  const painel = useRef(null);
  const titulo = useRef(null);

  useEffect(() => {
    const abrir = () => {
      setConfirmando(false);
      if (!painel.current.open) painel.current.showModal();
    };
    window.addEventListener(EVENTO, abrir);
    return () => window.removeEventListener(EVENTO, abrir);
  }, []);

  const fechar = () => painel.current.close();

  return (
    <dialog
      ref={painel}
      className="painel"
      aria-labelledby="titulo-lista"
      onClick={(e) => e.target === painel.current && fechar()}
    >
      <div className="painel-conteudo">
        <div className="painel-topo">
          <h2 id="titulo-lista" ref={titulo} tabIndex={-1}>
            Lista de orçamento
          </h2>
          <button type="button" className="botao-icone" onClick={fechar} aria-label="Fechar lista">
            <X size={24} aria-hidden />
          </button>
        </div>

        {itens.length === 0 ? (
          <div className="painel-vazio">
            <p>Sua lista está vazia. Adicione os produtos que você precisa e peça o orçamento de todos de uma vez.</p>
            <Link className="botao" href="/#produtos" onClick={fechar}>
              Ver produtos
            </Link>
          </div>
        ) : (
          <>
            <div className="painel-rolagem">
              <ul className="lista-itens">
                {itens.map((item) => (
                  <li key={item.id}>
                    <div className="item-foto">
                      <FotoProduto url={item.foto} alt="" sizes="72px" />
                    </div>
                    <div className="item-texto">
                      <Link href={`/produtos/${item.slug}`} prefetch={false} onClick={fechar}>
                        {item.nome}
                      </Link>
                      {item.medidas && <p>{item.medidas}</p>}
                      <div className="item-quantidade">
                        <Quantidade
                          valor={item.quantidade}
                          unidade={item.unidade}
                          rotulo={`Quantidade de ${item.nome}`}
                          aoMudar={(q) => mudarQuantidade(item.id, q)}
                        />
                        <span>{item.unidade}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="botao-icone"
                      onClick={() => {
                        removerItem(item.id);
                        titulo.current.focus();
                      }}
                      aria-label={`Remover ${item.nome}`}
                    >
                      <Trash2 size={20} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
              <label className="campo">
                <span>Observação (opcional)</span>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={observacao}
                  onChange={(e) => mudarObservacao(e.target.value)}
                />
              </label>
            </div>
            <div className="painel-rodape">
              <BotaoWhatsApp href={linkDeOrcamento(itens, observacao)}>Pedir orçamento da lista</BotaoWhatsApp>
              {confirmando ? (
                <div className="confirmar-limpar">
                  <span>Remover todos os itens?</span>
                  <button
                    type="button"
                    className="botao-texto"
                    onClick={() => {
                      limparLista();
                      setConfirmando(false);
                      titulo.current.focus();
                    }}
                  >
                    Limpar tudo
                  </button>
                  <button type="button" className="botao-texto" autoFocus onClick={() => setConfirmando(false)}>
                    Cancelar
                  </button>
                </div>
              ) : (
                <button type="button" className="botao-texto" onClick={() => setConfirmando(true)}>
                  Limpar tudo
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
