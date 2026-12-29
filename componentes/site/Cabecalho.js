"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, MapPin, Menu, X } from "lucide-react";
import { IconeWhatsApp } from "@/componentes/Icones";
import { loja } from "@/lib/config";
import { useLista } from "@/lib/lista";
import { abrirLista } from "./PainelLista";

const MENU = [
  ["Início", "#inicio"],
  ["Produtos", "#produtos"],
  ["Como funciona", "#como-funciona"],
  ["Nossa loja", "#nossa-loja"],
  ["Contato", "#contato"],
];

export function Cabecalho() {
  const naInicial = usePathname() === "/";
  const [aberto, setAberto] = useState(false);
  const botaoMenu = useRef(null);
  const total = useLista().itens.length;
  const fechar = () => setAberto(false);

  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e) => {
      if (e.key !== "Escape") return;
      setAberto(false);
      botaoMenu.current?.focus();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto]);

  // Na página inicial o link é só a âncora: rola suave e mantém o filtro do endereço.
  const itens = MENU.map(([texto, ancora]) => (
    <li key={ancora}>
      {naInicial ? (
        <a href={ancora} onClick={fechar}>
          {texto}
        </a>
      ) : (
        <Link href={ancora === "#inicio" ? "/" : `/${ancora}`} onClick={fechar}>
          {texto}
        </Link>
      )}
    </li>
  ));

  const logo = (
    <Image src="/logo-cabecalho.png" alt={`${loja.nome}, ir para o início`} width={720} height={181} sizes="190px" preload />
  );

  return (
    <header className="cabecalho">
      <div className="container cabecalho-linha">
        {naInicial ? (
          <a href="#inicio" className="cabecalho-logo" onClick={fechar}>
            {logo}
          </a>
        ) : (
          <Link href="/" className="cabecalho-logo" onClick={fechar}>
            {logo}
          </Link>
        )}

        <nav className="menu-largo" aria-label="Menu principal">
          <ul>{itens}</ul>
        </nav>

        <div className="cabecalho-acoes">
          <a className="botao botao-contorno botao-chegar" href={loja.mapa.link} target="_blank" rel="noopener noreferrer">
            <MapPin size={18} aria-hidden />
            Como chegar
          </a>
          <a
            className="botao botao-whats"
            href={loja.whatsapp.linkGeral}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
          >
            <IconeWhatsApp size={20} />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            className="botao-icone"
            onClick={abrirLista}
            aria-haspopup="dialog"
            aria-label={`Lista de orçamento, ${total} ${total === 1 ? "item" : "itens"}`}
          >
            <ClipboardList size={24} aria-hidden />
            {total > 0 && (
              <span className="contador" key={total} aria-hidden>
                {total > 99 ? "99+" : total}
              </span>
            )}
          </button>
          <button
            ref={botaoMenu}
            type="button"
            className="botao-icone botao-menu"
            onClick={() => setAberto(!aberto)}
            aria-expanded={aberto}
            aria-controls="menu-celular"
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          >
            {aberto ? <X size={26} aria-hidden /> : <Menu size={26} aria-hidden />}
          </button>
        </div>
      </div>

      <nav id="menu-celular" className="menu-celular" aria-label="Menu" hidden={!aberto}>
        <ul className="container">
          {itens}
          <li>
            <a href={loja.mapa.link} target="_blank" rel="noopener noreferrer" onClick={fechar}>
              <MapPin size={20} aria-hidden />
              Como chegar
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
