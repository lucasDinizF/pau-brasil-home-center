// Opções fixas usadas no cadastro de produtos e no site.

export const SELOS = {
  sob_medida: "Sob medida",
  medida_padrao: "Medida padrão",
};

// valor salvo no banco -> plural. "decimal" libera quantidades como 12,5.
export const UNIDADES = {
  unidade: { plural: "unidades" },
  peça: { plural: "peças" },
  metro: { plural: "metros", decimal: true },
  "m²": { plural: "m²", decimal: true },
  "m³": { plural: "m³", decimal: true },
  barra: { plural: "barras" },
  chapa: { plural: "chapas" },
  folha: { plural: "folhas" },
  par: { plural: "pares" },
  jogo: { plural: "jogos" },
  kit: { plural: "kits" },
  caixa: { plural: "caixas" },
  pacote: { plural: "pacotes" },
  rolo: { plural: "rolos" },
  saco: { plural: "sacos" },
  lata: { plural: "latas" },
  galão: { plural: "galões" },
  litro: { plural: "litros", decimal: true },
  kg: { plural: "kg", decimal: true },
};

export const ICONES = {
  madeira: "Tábua",
  chapa: "Chapas",
  porta: "Porta",
  janela: "Janela",
  telhado: "Telhado",
  ferragem: "Dobradiça",
  acabamento: "Rolo de pintura",
  vedacao: "Vedação",
  ferramenta: "Martelo",
  piso: "Piso",
  caixa: "Caixa",
};

export const FOTO_TIPOS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const FOTO_MAX_BYTES = 5 * 1024 * 1024; // igual ao limite do bucket no SQL
export const FOTO_MAX_ORIGINAL = 25 * 1024 * 1024; // antes da redução no navegador
export const FOTOS_POR_PRODUTO = 10;

export const QUANTIDADE_MAX = 99999;

export function aceitaDecimal(unidade) {
  return Boolean(UNIDADES[unidade]?.decimal);
}

/** Devolve uma quantidade válida, ou null se o texto não for um número positivo. */
export function lerQuantidade(texto, unidade) {
  const numero = Number(String(texto).trim().replace(",", "."));
  if (!Number.isFinite(numero) || numero <= 0) return null;
  const ajustado = aceitaDecimal(unidade) ? Math.round(numero * 100) / 100 : Math.round(numero);
  return ajustado > 0 ? Math.min(ajustado, QUANTIDADE_MAX) : null;
}

/** Sem separador de milhar, para o campo de quantidade poder ser relido. */
export const formatarQuantidade = (n) => String(n).replace(".", ",");

export function quantidadeComUnidade(quantidade, unidade) {
  const nome = quantidade >= 2 ? (UNIDADES[unidade]?.plural ?? unidade) : unidade;
  return `${formatarQuantidade(quantidade)} ${nome}`;
}
