// Todos os dados da loja ficam aqui. Mudou telefone, horário ou endereço?
// Altere só este arquivo e o site inteiro acompanha.

const endereco = {
  rua: "Av. Lúcia Sabóia, 285",
  bairro: "Centro",
  cidade: "Sobral",
  estado: "CE",
};

const enderecoCompleto = `${endereco.rua}, ${endereco.bairro}, ${endereco.cidade} - ${endereco.estado}`;
const buscaNoMapa = encodeURIComponent(`Pau Brasil Home Center, ${enderecoCompleto}`);

const semana = [
  ["07:30", "12:00"],
  ["13:30", "17:30"],
];

export const loja = {
  nome: "Pau Brasil Home Center",
  descricao:
    "Loja de madeiras e materiais para construção no Centro de Sobral - CE. Veja os produtos, monte sua lista e peça o orçamento pelo WhatsApp.",
  endereco,
  enderecoCompleto,
  cnpj: "86.924.123/0001-34",
  telefone: "(88) 99695-3806",
  telefoneLink: "tel:+5588996953806",
  whatsapp: {
    // Contato geral (o link curto não aceita mensagem personalizada).
    linkGeral: "https://wa.me/message/LAQ7MOWVLY5PA1",
    // Número usado nos pedidos de orçamento, que levam mensagem pronta.
    numero: "5588996953806",
  },
  instagram: {
    usuario: "@paubrasilhomecenter",
    link: "https://instagram.com/paubrasilhomecenter",
  },
  email: "madpaubrasil2@hotmail.com",
  pagamentos: ["Dinheiro", "Cartão", "Pix"],
  mapa: {
    link: `https://www.google.com/maps/search/?api=1&query=${buscaNoMapa}`,
    incorporado: `https://www.google.com/maps?q=${buscaNoMapa}&z=17&hl=pt-BR&output=embed`,
  },
  fusoHorario: "America/Fortaleza",
  // 0 = domingo, 1 = segunda ... 6 = sábado. Lista vazia = fechado.
  horarios: [[], semana, semana, semana, semana, semana, [["07:30", "12:00"]]],
};

/** Endereço público do site, usado em SEO e compartilhamento. */
export function urlDoSite() {
  const definido = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (definido) return /^https?:\/\//.test(definido) ? definido : `https://${definido}`;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  // A Netlify informa o endereço do site em "URL".
  if (process.env.NETLIFY && process.env.URL) return process.env.URL.replace(/\/+$/, "");
  return "http://localhost:3000";
}
