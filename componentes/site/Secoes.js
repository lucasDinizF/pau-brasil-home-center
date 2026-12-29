import Image from "next/image";
import { Banknote, ChevronDown, CreditCard, MapPin, QrCode } from "lucide-react";
import { loja } from "@/lib/config";
import { textoDoDia } from "@/lib/horarios";
import { AbertoAgora, TabelaDeHorarios } from "./Horarios";
import { BotaoWhatsApp } from "./BotaoWhatsApp";

const ICONES_PAGAMENTO = { Dinheiro: Banknote, Cartão: CreditCard, Pix: QrCode };

export function ChamadaPrincipal() {
  return (
    <section id="inicio" className="principal">
      <div className="container principal-grade">
        <div className="principal-texto">
          <AbertoAgora />
          <h1>{loja.nome.replace("Home Center", "Home\u00a0Center")}</h1>
          <p className="principal-frase">
            Madeiras e materiais para construção no Centro de Sobral. Escolha os produtos e peça seu orçamento pelo
            WhatsApp.
          </p>
          <div className="botoes">
            <BotaoWhatsApp>Falar no WhatsApp</BotaoWhatsApp>
            <a className="botao botao-contorno" href="#produtos">
              Ver produtos
            </a>
          </div>
        </div>
        <div className="principal-imagem">
          <Image src="/pilha-madeira.svg" alt="" width={720} height={601} unoptimized preload />
        </div>
      </div>
    </section>
  );
}

const PASSOS = [
  ["Escolha os produtos", "Navegue pelo catálogo e adicione à lista o que você precisa, com as quantidades."],
  ["Envie a lista pelo WhatsApp", "A mensagem já vai pronta, com todos os itens. É só conferir e enviar."],
  ["Receba o orçamento da loja", "Nossa equipe responde pela conversa com os valores."],
];

export function ComoFunciona() {
  return (
    <section id="como-funciona" className="secao como-funciona" aria-labelledby="titulo-como">
      <div className="container">
        <h2 id="titulo-como">Como funciona</h2>
        <ol className="passos">
          {PASSOS.map(([titulo, texto], i) => (
            <li key={titulo}>
              <span className="passo-numero" aria-hidden>
                {i + 1}
              </span>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </li>
          ))}
        </ol>
        <div className="pagamentos">
          <h3>Formas de pagamento</h3>
          <ul>
            {loja.pagamentos.map((nome) => {
              const Icone = ICONES_PAGAMENTO[nome] ?? Banknote;
              return (
                <li key={nome}>
                  <Icone size={22} aria-hidden />
                  {nome}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function NossaLoja() {
  return (
    <section id="nossa-loja" className="secao nossa-loja" aria-labelledby="titulo-loja">
      <div className="container loja-grade">
        <div>
          <h2 id="titulo-loja">Nossa loja</h2>
          <address>
            {loja.endereco.rua}
            <br />
            {loja.endereco.bairro}, {loja.endereco.cidade} - {loja.endereco.estado}
          </address>
          <TabelaDeHorarios />
          <a className="botao" href={loja.mapa.link} target="_blank" rel="noopener noreferrer">
            <MapPin size={20} aria-hidden />
            Como chegar
          </a>
        </div>
        <div className="mapa">
          <iframe
            src={loja.mapa.incorporado}
            title={`Mapa com a localização da ${loja.nome}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}

export function Perguntas() {
  const perguntas = [
    [
      "Como faço para pedir um orçamento?",
      "Adicione os produtos à lista, ajuste as quantidades e toque em “Pedir orçamento da lista”. O WhatsApp abre com a mensagem pronta para enviar. Se quiser só um produto, use o botão “Pedir orçamento” dele.",
    ],
    [
      "Por que o site não mostra preços?",
      "O site é um catálogo. Os valores são passados pela loja no WhatsApp, de acordo com os produtos e as quantidades que você precisa.",
    ],
    [
      "Qual é o horário de funcionamento?",
      `Segunda a sexta, das ${textoDoDia(1).replace(" e ", " e das ")}. Sábado, das ${textoDoDia(6)}. Domingo a loja não abre.`,
    ],
    ["Onde fica a loja?", `Na ${loja.enderecoCompleto}.`],
    ["Quais são as formas de pagamento?", "Dinheiro, cartão e Pix."],
  ];
  return (
    <section className="secao perguntas" aria-labelledby="titulo-perguntas">
      <div className="container perguntas-grade">
        <h2 id="titulo-perguntas">Perguntas frequentes</h2>
        <div>
          {perguntas.map(([pergunta, resposta]) => (
            <details key={pergunta}>
              <summary>
                {pergunta}
                <ChevronDown size={22} aria-hidden />
              </summary>
              <p>{resposta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ChamadaFinal() {
  return (
    <section id="contato" className="chamada-final" aria-labelledby="titulo-contato">
      <div className="container">
        <h2 id="titulo-contato">Conte o que você precisa e peça seu orçamento</h2>
        <BotaoWhatsApp className="botao-claro">Falar no WhatsApp</BotaoWhatsApp>
      </div>
    </section>
  );
}
