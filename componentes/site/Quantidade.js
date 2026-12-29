"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { aceitaDecimal, formatarQuantidade, lerQuantidade, QUANTIDADE_MAX } from "@/lib/opcoes";

/** Campo de quantidade com botões. Metro, m², kg etc. aceitam vírgula. */
export function Quantidade({ valor, unidade, rotulo, aoMudar }) {
  const [rascunho, setRascunho] = useState(null);

  function digitar(texto) {
    setRascunho(texto);
    const lido = lerQuantidade(texto, unidade);
    if (lido) aoMudar(lido);
  }
  function somar(passo) {
    setRascunho(null);
    aoMudar(lerQuantidade(valor + passo, unidade) ?? valor);
  }

  return (
    <div className="quantidade" role="group" aria-label={rotulo}>
      <button type="button" onClick={() => somar(-1)} disabled={valor <= 1} aria-label="Diminuir">
        <Minus size={18} aria-hidden />
      </button>
      <input
        type="text"
        inputMode={aceitaDecimal(unidade) ? "decimal" : "numeric"}
        value={rascunho ?? formatarQuantidade(valor)}
        onChange={(e) => digitar(e.target.value)}
        onFocus={(e) => e.target.select()}
        onBlur={() => setRascunho(null)}
        aria-label={rotulo}
        maxLength={8}
      />
      <button type="button" onClick={() => somar(1)} disabled={valor >= QUANTIDADE_MAX} aria-label="Aumentar">
        <Plus size={18} aria-hidden />
      </button>
    </div>
  );
}
