"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { definirFiltro, useFiltro } from "@/lib/filtro";
import { combinaComBusca } from "@/lib/texto";
import { linkPerguntarProduto } from "@/lib/whatsapp";
import { BotaoWhatsApp } from "./BotaoWhatsApp";
import { CardProduto } from "./CardProduto";

const POR_VEZ = 12;

function Vazio({ titulo, texto, children }) {
  return (
    <div className="vazio">
      <h3>{titulo}</h3>
      <p>{texto}</p>
      <div className="botoes">{children}</div>
    </div>
  );
}

/** Usado na página inicial e, com "pagina", na página /produtos. */
export function Catalogo({ categorias, produtos, erro, pagina }) {
  const filtro = useFiltro();
  const { busca } = filtro;
  const categoria = categorias.find((c) => c.slug === filtro.categoria);

  // "Carregar mais" volta ao começo quando o filtro muda.
  const chave = `${categoria?.slug}|${busca}`;
  const [limite, setLimite] = useState({ chave, total: POR_VEZ });
  const total = limite.chave === chave ? limite.total : POR_VEZ;

  const encontrados = produtos.filter(
    (p) => (!categoria || p.categoriaId === categoria.id) && combinaComBusca(p.nome, busca),
  );
  const visiveis = encontrados.slice(0, total);

  function carregarMais() {
    setLimite({ chave, total: total + POR_VEZ });
    // Leva o foco do teclado ao primeiro produto novo.
    const proximo = encontrados[total]?.id;
    requestAnimationFrame(() =>
      document.querySelector(`[data-produto="${proximo}"] h3 a`)?.focus({ preventScroll: true }),
    );
  }

  function conteudo() {
    if (erro) {
      return (
        <Vazio
          titulo="Não foi possível carregar os produtos agora"
          texto="Tente de novo em instantes ou pergunte direto à loja."
        >
          <BotaoWhatsApp>Falar no WhatsApp</BotaoWhatsApp>
        </Vazio>
      );
    }
    if (!produtos.length) {
      return (
        <Vazio
          titulo="Em breve nossos produtos estarão aqui"
          texto="Enquanto isso, conte pelo WhatsApp o que você procura."
        >
          <BotaoWhatsApp>Falar no WhatsApp</BotaoWhatsApp>
        </Vazio>
      );
    }
    return (
      <>
        <div className="filtros">
          <form role="search" className="busca" onSubmit={(e) => e.preventDefault()}>
            <Search size={20} aria-hidden />
            <input
              type="search"
              value={busca}
              onChange={(e) => definirFiltro({ busca: e.target.value })}
              placeholder="Buscar produto pelo nome"
              aria-label="Buscar produto pelo nome"
              autoComplete="off"
              enterKeyHint="search"
              maxLength={80}
            />
            {busca && (
              <button type="button" aria-label="Limpar busca" onClick={() => definirFiltro({ busca: "" })}>
                <X size={18} aria-hidden />
              </button>
            )}
          </form>
          <div className="pilulas" role="group" aria-label="Filtrar por categoria">
            {[{ id: "todos", nome: "Todos", slug: "" }, ...categorias].map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={(categoria?.slug ?? "") === c.slug}
                onClick={() => definirFiltro({ categoria: c.slug })}
              >
                {c.nome}
              </button>
            ))}
          </div>
        </div>

        <p className="contagem" role="status">
          {encontrados.length === 1 ? "1 produto" : `${encontrados.length} produtos`}
          {categoria && ` em ${categoria.nome}`}
        </p>

        {visiveis.length > 0 ? (
          <ul className="grade-produtos">
            {visiveis.map((p) => (
              <li key={p.id} data-produto={p.id}>
                <CardProduto produto={p} />
              </li>
            ))}
          </ul>
        ) : (
          <Vazio
            titulo={busca ? `Nenhum produto encontrado para “${busca}”` : "Ainda não há produtos nesta categoria"}
            texto="Pergunte à loja: talvez a gente tenha e ainda não esteja no site."
          >
            <BotaoWhatsApp href={linkPerguntarProduto(busca || categoria?.nome)}>Perguntar no WhatsApp</BotaoWhatsApp>
            <button
              type="button"
              className="botao botao-contorno"
              onClick={() => definirFiltro({ busca: "", categoria: "" })}
            >
              Ver todos os produtos
            </button>
          </Vazio>
        )}

        {encontrados.length > total && (
          <div className="carregar-mais">
            <button type="button" className="botao botao-contorno" onClick={carregarMais}>
              Carregar mais
            </button>
          </div>
        )}
      </>
    );
  }

  return (
    <section id="produtos" className="secao catalogo" aria-labelledby="titulo-produtos">
      <div className="container">
        {pagina ? (
          <>
            <h1 id="titulo-produtos">{categoria?.nome ?? "Nossos produtos"}</h1>
            <h2 className="so-leitor">Lista de produtos</h2>
          </>
        ) : (
          <h2 id="titulo-produtos">Nossos produtos</h2>
        )}
        {conteudo()}
      </div>
    </section>
  );
}
