import { IconeWhatsApp } from "@/componentes/Icones";
import { loja } from "@/lib/config";

export function BotaoWhatsApp({ children, href = loja.whatsapp.linkGeral, contorno, className = "" }) {
  return (
    <a
      className={`botao ${contorno ? "botao-contorno" : ""} ${className}`}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <IconeWhatsApp size={20} />
      {children}
    </a>
  );
}
