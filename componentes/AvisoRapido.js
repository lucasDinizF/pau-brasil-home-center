"use client";

import { useEffect, useState } from "react";
import { Check, CircleAlert, X } from "lucide-react";

const EVENTO = "aviso-rapido";

/** avisar("Salvo") | avisar("Falhou", { erro: true }) | avisar("...", { acao: { texto, aoClicar } }) */
export function avisar(texto, opcoes = {}) {
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: { texto, ...opcoes, chave: Date.now() } }));
}

export function AvisoRapido() {
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    let relogio;
    const mostrar = (e) => {
      clearTimeout(relogio);
      setAviso(e.detail);
      relogio = setTimeout(() => setAviso(null), e.detail.erro ? 8000 : 4500);
    };
    window.addEventListener(EVENTO, mostrar);
    return () => {
      clearTimeout(relogio);
      window.removeEventListener(EVENTO, mostrar);
    };
  }, []);

  return (
    <div className="aviso-area" role="status" aria-live="polite">
      {aviso && (
        <div className="aviso" key={aviso.chave}>
          {aviso.erro ? <CircleAlert size={20} aria-hidden /> : <Check size={20} aria-hidden />}
          <span>{aviso.texto}</span>
          {aviso.acao && (
            <button
              type="button"
              className="aviso-acao"
              onClick={() => {
                setAviso(null);
                aviso.acao.aoClicar();
              }}
            >
              {aviso.acao.texto}
            </button>
          )}
          <button type="button" className="aviso-fechar" aria-label="Fechar aviso" onClick={() => setAviso(null)}>
            <X size={18} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
