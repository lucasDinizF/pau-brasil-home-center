"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { FotoProduto } from "./CardProduto";

export function Galeria({ fotos, nome }) {
  const [atual, setAtual] = useState(0);
  const janela = useRef(null);
  const foto = fotos[atual];
  const varias = fotos.length > 1;
  const alt = varias ? `${nome}, foto ${atual + 1} de ${fotos.length}` : nome;
  const mover = (passo) => setAtual((i) => (i + passo + fotos.length) % fotos.length);

  if (!foto) {
    return (
      <div className="galeria">
        <div className="galeria-principal">
          <FotoProduto />
        </div>
      </div>
    );
  }

  return (
    <div className="galeria">
      <button
        type="button"
        className="galeria-principal"
        onClick={() => janela.current.showModal()}
        aria-label={`Ampliar: ${alt}`}
      >
        <Image src={foto.url} alt={alt} fill preload sizes="(max-width: 860px) 94vw, 580px" />
        <span className="galeria-ampliar" aria-hidden>
          <Maximize2 size={18} />
          Ampliar
        </span>
      </button>

      {varias && (
        <ul className="miniaturas">
          {fotos.map((f, i) => (
            <li key={f.id}>
              <button
                type="button"
                onClick={() => setAtual(i)}
                aria-label={`Ver foto ${i + 1}`}
                aria-current={i === atual ? "true" : undefined}
              >
                <Image src={f.url} alt="" fill sizes="84px" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={janela}
        className="ampliada"
        aria-label={`Fotos de ${nome}`}
        onClick={(e) => e.target === e.currentTarget && janela.current.close()}
        onKeyDown={(e) => {
          if (varias && e.key === "ArrowLeft") mover(-1);
          if (varias && e.key === "ArrowRight") mover(1);
        }}
      >
        <div className="ampliada-foto">
          <Image src={foto.url} alt={alt} fill sizes="100vw" />
        </div>
        <button type="button" className="ampliada-fechar" onClick={() => janela.current.close()} aria-label="Fechar">
          <X size={26} aria-hidden />
        </button>
        {varias && (
          <>
            <button type="button" className="ampliada-anterior" onClick={() => mover(-1)} aria-label="Foto anterior">
              <ChevronLeft size={28} aria-hidden />
            </button>
            <button type="button" className="ampliada-proxima" onClick={() => mover(1)} aria-label="Próxima foto">
              <ChevronRight size={28} aria-hidden />
            </button>
          </>
        )}
      </dialog>
    </div>
  );
}
