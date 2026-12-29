"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { SELOS } from "@/lib/opcoes";
import { linkDeOrcamento } from "@/lib/whatsapp";
import { adicionarComAviso } from "./PainelLista";
import { BotaoWhatsApp } from "./BotaoWhatsApp";

export function FotoProduto({ url, alt, ...resto }) {
  return url ? (
    <Image src={url} alt={alt} fill {...resto} />
  ) : (
    <Image src="/sem-foto.svg" alt="Produto ainda sem foto" fill unoptimized />
  );
}

export function CardProduto({ produto }) {
  const { nome, slug, medidas, resumo, selo, foto } = produto;
  return (
    <article className="card">
      <div className="card-foto">
        <FotoProduto url={foto} alt={nome} sizes="(max-width: 560px) 92vw, (max-width: 1000px) 45vw, 290px" />
        {selo && <span className={`selo selo-${selo}`}>{SELOS[selo]}</span>}
      </div>
      <div className="card-texto">
        <h3>
          <Link href={`/produtos/${slug}`} prefetch={false}>
            {nome}
          </Link>
        </h3>
        {medidas && <p className="card-medidas">{medidas}</p>}
        {resumo && <p className="card-resumo">{resumo}</p>}
      </div>
      <div className="card-botoes">
        <BotaoWhatsApp href={linkDeOrcamento([{ ...produto, quantidade: 1 }])}>
          Pedir orçamento<span className="so-leitor"> de {nome}</span>
        </BotaoWhatsApp>
        <button type="button" className="botao botao-contorno" onClick={() => adicionarComAviso(produto)}>
          <Plus size={18} aria-hidden />
          Adicionar à lista<span className="so-leitor">: {nome}</span>
        </button>
      </div>
    </article>
  );
}
