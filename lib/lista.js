"use client";

import { useSyncExternalStore } from "react";
import { lerQuantidade, QUANTIDADE_MAX } from "./opcoes";

// Lista de orçamento, guardada no navegador (localStorage).
const CHAVE = "paubrasil:lista";
const VAZIA = { itens: [], observacao: "" };

let estado = null;
const ouvintes = new Set();

function limpar(dados) {
  const itens = Array.isArray(dados?.itens) ? dados.itens : [];
  return {
    observacao: typeof dados?.observacao === "string" ? dados.observacao : "",
    itens: itens
      .filter((i) => i && typeof i.id === "string" && typeof i.nome === "string")
      .map((i) => ({ ...i, quantidade: lerQuantidade(i.quantidade, i.unidade) ?? 1 })),
  };
}

function carregar() {
  try {
    return limpar(JSON.parse(localStorage.getItem(CHAVE)));
  } catch {
    return VAZIA;
  }
}

function ler() {
  estado ??= carregar();
  return estado;
}

function salvar(novo) {
  estado = novo;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novo));
  } catch {
    // Navegação privada ou sem espaço: a lista vale até fechar a página.
  }
  ouvintes.forEach((avisar) => avisar());
}

function assinar(avisar) {
  const outraAba = (e) => {
    if (e.key !== CHAVE && e.key !== null) return;
    estado = null;
    avisar();
  };
  ouvintes.add(avisar);
  window.addEventListener("storage", outraAba);
  return () => {
    ouvintes.delete(avisar);
    window.removeEventListener("storage", outraAba);
  };
}

export const useLista = () => useSyncExternalStore(assinar, ler, () => VAZIA);

export function adicionarItem(produto, quantidade = 1) {
  const { itens, observacao } = ler();
  const { id, slug, nome, medidas, unidade, foto } = produto;
  const existente = itens.find((i) => i.id === id);
  const total = Math.min((existente?.quantidade ?? 0) + quantidade, QUANTIDADE_MAX);
  const item = {
    id, slug, nome, medidas, unidade, foto,
    quantidade: lerQuantidade(total, unidade) ?? 1,
  };
  salvar({
    observacao,
    itens: existente ? itens.map((i) => (i.id === id ? item : i)) : [...itens, item],
  });
}

export function mudarQuantidade(id, quantidade) {
  const atual = ler();
  salvar({ ...atual, itens: atual.itens.map((i) => (i.id === id ? { ...i, quantidade } : i)) });
}

export function removerItem(id) {
  const atual = ler();
  salvar({ ...atual, itens: atual.itens.filter((i) => i.id !== id) });
}

export const mudarObservacao = (observacao) => salvar({ ...ler(), observacao });
export const limparLista = () => salvar(VAZIA);
