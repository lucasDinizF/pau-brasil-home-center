/** Minúsculas e sem acentos, para comparar "Vedação" com "vedacao". */
export const normalizar = (texto = "") =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** "Porta de Madeira 0,80m" vira "porta-de-madeira-0-80m" */
export const criarSlug = (texto) =>
  normalizar(texto)
    .replace(/²/g, "2")
    .replace(/³/g, "3")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");

export function resumir(texto = "", limite = 120) {
  const limpo = texto.replace(/\s+/g, " ").trim();
  if (limpo.length <= limite) return limpo;
  return `${limpo.slice(0, limite).replace(/\s+\S*$/, "")}…`;
}

/** Todas as palavras buscadas precisam aparecer no nome, em qualquer ordem. */
export function combinaComBusca(nome, busca) {
  const alvo = normalizar(nome);
  return normalizar(busca)
    .split(/\s+/)
    .every((palavra) => alvo.includes(palavra));
}
