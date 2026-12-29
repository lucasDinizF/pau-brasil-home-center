import { loja } from "./config.js";

export const DIAS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

const SIGLAS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

const paraMinutos = (hora) => {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
};

/** "07:30" vira "7:30" */
export const formatarHora = (hora) => hora.replace(/^0/, "");

export function textoDoDia(dia) {
  const turnos = loja.horarios[dia];
  if (!turnos.length) return "Fechado";
  return turnos.map(([de, ate]) => `${formatarHora(de)}\u00a0às\u00a0${formatarHora(ate)}`).join(" e ");
}

/** Dia da semana e minutos do dia no fuso da loja, seja qual for o do visitante. */
export function agoraNaLoja(data = new Date()) {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: loja.fusoHorario,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(data);
  const valor = (tipo) => partes.find((p) => p.type === tipo).value;
  return {
    dia: SIGLAS[valor("weekday")],
    minutos: Number(valor("hour")) * 60 + Number(valor("minute")),
  };
}

/** Diz se a loja está aberta e quando isso muda. */
export function situacaoDaLoja(data = new Date()) {
  const { dia, minutos } = agoraNaLoja(data);

  for (const [de, ate] of loja.horarios[dia]) {
    if (minutos >= paraMinutos(de) && minutos < paraMinutos(ate)) {
      return { aberto: true, dia, detalhe: `fecha às ${formatarHora(ate)}` };
    }
    if (minutos < paraMinutos(de)) {
      return { aberto: false, dia, detalhe: `abre hoje às ${formatarHora(de)}` };
    }
  }

  for (let i = 1; i <= 7; i++) {
    const proximo = (dia + i) % 7;
    const primeiro = loja.horarios[proximo][0];
    if (primeiro) {
      const quando = i === 1 ? "amanhã" : DIAS[proximo].toLowerCase();
      return { aberto: false, dia, detalhe: `abre ${quando} às ${formatarHora(primeiro[0])}` };
    }
  }
  return { aberto: false, dia, detalhe: "" };
}
