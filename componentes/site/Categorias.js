import Link from "next/link";
import { IconeCategoria } from "@/componentes/Icones";

export function Categorias({ categorias }) {
  if (!categorias.length) return null;

  return (
    <section className="secao categorias" aria-labelledby="titulo-categorias">
      <div className="container">
        <h2 id="titulo-categorias">Compre por categoria</h2>
        <ul className="grade-categorias">
          {categorias.map((c) => (
            <li key={c.id}>
              <Link href={`/produtos?categoria=${c.slug}`}>
                <IconeCategoria nome={c.icone} />
                <span>{c.nome}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
