"use client";

import { useEffect, useRef } from "react";

/** Janela de confirmação. Fica aberta enquanto estiver na tela. */
export function Confirmar({ titulo, texto, botao, ocupado, aoConfirmar, aoCancelar }) {
  const janela = useRef(null);
  useEffect(() => {
    const elemento = janela.current;
    elemento.showModal();
    return () => elemento.close();
  }, []);

  return (
    <dialog
      ref={janela}
      className="janela"
      aria-labelledby="confirmar-titulo"
      onCancel={(e) => {
        e.preventDefault();
        if (!ocupado) aoCancelar();
      }}
    >
      <h2 id="confirmar-titulo">{titulo}</h2>
      <p>{texto}</p>
      <div className="botoes">
        <button type="button" className="botao botao-contorno" autoFocus disabled={ocupado} onClick={aoCancelar}>
          Cancelar
        </button>
        <button type="button" className="botao" disabled={ocupado} onClick={aoConfirmar}>
          {ocupado ? "Excluindo…" : botao}
        </button>
      </div>
    </dialog>
  );
}
