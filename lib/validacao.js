import { ICONES, SELOS, UNIDADES } from "./opcoes.js";

// Regras usadas no servidor antes de gravar. O banco repete as principais.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const ehUuid = (valor) => typeof valor === "string" && UUID.test(valor);

const texto = (valor) => (typeof valor === "string" ? valor.trim() : "");

/** Devolve { dados } ou { erros: { campo: "mensagem" } } */
export function validarProduto(entrada) {
  const dados = {
    nome: texto(entrada?.nome).replace(/\s+/g, " "),
    categoria_id: texto(entrada?.categoria_id),
    descricao: texto(entrada?.descricao),
    medidas: texto(entrada?.medidas),
    unidade: texto(entrada?.unidade),
    selo: texto(entrada?.selo) || null,
    destaque: entrada?.destaque === true,
    ativo: entrada?.ativo === true,
  };
  const erros = {};
  if (dados.nome.length < 2) erros.nome = "Escreva o nome do produto.";
  else if (dados.nome.length > 120) erros.nome = "Use no máximo 120 caracteres.";
  if (!ehUuid(dados.categoria_id)) erros.categoria_id = "Escolha uma categoria.";
  if (dados.descricao.length > 5000) erros.descricao = "Use no máximo 5.000 caracteres.";
  if (dados.medidas.length > 160) erros.medidas = "Use no máximo 160 caracteres.";
  if (!Object.hasOwn(UNIDADES, dados.unidade)) erros.unidade = "Escolha a unidade de venda.";
  if (dados.selo && !Object.hasOwn(SELOS, dados.selo)) erros.selo = "Escolha um selo da lista.";
  return Object.keys(erros).length ? { erros } : { dados };
}

export function validarCategoria(entrada) {
  const nome = texto(entrada?.nome).replace(/\s+/g, " ");
  const icone = texto(entrada?.icone);
  if (nome.length < 2) return { erro: "Escreva o nome da categoria." };
  if (nome.length > 60) return { erro: "Use no máximo 60 caracteres no nome." };
  if (!Object.hasOwn(ICONES, icone)) return { erro: "Escolha um ícone da lista." };
  return { dados: { nome, icone } };
}

/** Confere os primeiros bytes: o conteúdo precisa ser mesmo JPG, PNG ou WebP. */
export function ehImagemPermitida(bytes) {
  const b = Buffer.from(bytes);
  const jpg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  const png = b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp = b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP";
  return jpg || png || webp;
}
