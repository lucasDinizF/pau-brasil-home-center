"use client";

import { useSyncExternalStore } from "react";

// O filtro do catálogo mora no endereço da página (?categoria=portas&busca=...),
// assim o link pode ser copiado e compartilhado.
const EVENTO = "filtro-do-catalogo";

function assinar(avisar) {
  window.addEventListener("popstate", avisar);
  window.addEventListener(EVENTO, avisar);
  return () => {
    window.removeEventListener("popstate", avisar);
    window.removeEventListener(EVENTO, avisar);
  };
}

export function useFiltro() {
  const query = useSyncExternalStore(assinar, () => window.location.search, () => "");
  const params = new URLSearchParams(query);
  return { categoria: params.get("categoria") ?? "", busca: params.get("busca") ?? "" };
}

export function definirFiltro(mudancas) {
  const url = new URL(window.location.href);
  for (const [chave, valor] of Object.entries(mudancas)) {
    if (valor) url.searchParams.set(chave, valor);
    else url.searchParams.delete(chave);
  }
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event(EVENTO));
}
