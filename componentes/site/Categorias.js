"use client";

import { IconeCategoria } from "@/componentes/Icones";
import { definirFiltro } from "@/lib/filtro";

export function Categorias({ categorias }) {
  if (!categorias.length) return null;

  function abrir(evento, slug) {
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey) return;
    evento.preventDefault();
    definirFiltro({ categoria: slug, busca: "" });
    document.getElementById("produtos").scrollIntoView();
    document.getElementById("titulo-produtos").focus({ preventScroll: true });
  }

  return (
    <section className="secao categorias" aria-labelledby="titulo-categorias">
      <div className="container">
        <h2 id="titulo-categorias">Compre por categoria</h2>
        <ul className="grade-categorias">
          {categorias.map((c) => (
            <li key={c.id}>
              <a href={`/?categoria=${c.slug}#produtos`} onClick={(e) => abrir(e, c.slug)}>
                <IconeCategoria nome={c.icone} />
                <span>{c.nome}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
