import { loja } from "./config.js";
import { quantidadeComUnidade } from "./opcoes.js";

/** Monta a mensagem de orçamento: uma linha por item e a observação no final. */
export function mensagemDeOrcamento(itens, observacao = "") {
  const linhas = itens.map(({ quantidade, unidade, nome, medidas }) => {
    const detalhe = medidas ? ` (${medidas})` : "";
    return `- ${quantidadeComUnidade(quantidade, unidade)}: ${nome}${detalhe}`;
  });
  const texto = ["Olá! Vim pelo site e gostaria de um orçamento:", ...linhas];
  if (observacao.trim()) texto.push("", `Observação: ${observacao.trim()}`);
  return texto.join("\n");
}

const linkComTexto = (texto) =>
  `https://wa.me/${loja.whatsapp.numero}?text=${encodeURIComponent(texto)}`;

export const linkDeOrcamento = (itens, observacao) =>
  linkComTexto(mensagemDeOrcamento(itens, observacao));

export const linkPerguntarProduto = (busca) =>
  linkComTexto(
    busca
      ? `Olá! Vim pelo site e procurei por "${busca}", mas não encontrei. Vocês têm?`
      : "Olá! Vim pelo site e gostaria de saber sobre um produto.",
  );
