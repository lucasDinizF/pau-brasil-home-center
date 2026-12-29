"use client";

import { useSyncExternalStore } from "react";
import { DIAS, situacaoDaLoja, textoDoDia } from "@/lib/horarios";

// Atualiza a cada minuto. No servidor devolve null, porque a página fica
// guardada pronta e o horário precisa ser o do momento da visita.
function assinar(avisar) {
  const relogio = setInterval(avisar, 15000);
  document.addEventListener("visibilitychange", avisar);
  return () => {
    clearInterval(relogio);
    document.removeEventListener("visibilitychange", avisar);
  };
}
const minutoAtual = () => Math.floor(Date.now() / 60000);

function useSituacao() {
  const minuto = useSyncExternalStore(assinar, minutoAtual, () => null);
  return minuto === null ? null : situacaoDaLoja(new Date(minuto * 60000));
}

export function AbertoAgora() {
  const situacao = useSituacao();
  return (
    <p className={`situacao ${situacao?.aberto ? "esta-aberto" : ""}`}>
      {situacao ? (
        <>
          <span className="situacao-ponto" aria-hidden />
          <strong>{situacao.aberto ? "Aberto agora" : "Fechado"}</strong>
          <span>{situacao.detalhe}</span>
        </>
      ) : (
        <span>&nbsp;</span>
      )}
    </p>
  );
}

const ORDEM = [1, 2, 3, 4, 5, 6, 0];

export function TabelaDeHorarios() {
  const hoje = useSituacao()?.dia;
  return (
    <table className="horarios">
      <caption className="so-leitor">Horário de funcionamento</caption>
      <tbody>
        {ORDEM.map((dia) => (
          <tr key={dia} className={dia === hoje ? "hoje" : ""} aria-current={dia === hoje ? "date" : undefined}>
            <th scope="row">
              {DIAS[dia]}
              {dia === hoje && <span className="hoje-marca">Hoje</span>}
            </th>
            <td>{textoDoDia(dia)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
