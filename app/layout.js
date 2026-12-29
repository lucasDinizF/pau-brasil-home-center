import localFont from "next/font/local";
import { loja, urlDoSite } from "@/lib/config";
import "./globals.css";

const titulo = localFont({
  src: "./fontes/outfit-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--fonte-titulo",
});
const texto = localFont({
  src: "./fontes/hanken-grotesk-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--fonte-texto",
});

export const metadata = {
  metadataBase: new URL(urlDoSite()),
  title: {
    default: `${loja.nome} | Madeiras e materiais para construção em Sobral - CE`,
    template: `%s | ${loja.nome}`,
  },
  description: loja.descricao,
  applicationName: loja.nome,
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/icone.png", sizes: "64x64", type: "image/png" },
      { url: "/icone-grande.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icone-apple.png",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: loja.nome,
    images: [{ url: "/compartilhamento.png", width: 1200, height: 630, alt: loja.nome }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#F2ECDF" };

export default function LayoutRaiz({ children }) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${titulo.variable} ${texto.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
