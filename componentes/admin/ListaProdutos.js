"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { ImageOff, Pencil, Search, Star, Trash2 } from "lucide-react";
import { excluirProduto } from "@/app/admin/acoes";
import { avisar } from "@/componentes/AvisoRapido";
import { combinaComBusca } from "@/lib/texto";
import { Confirmar } from "./Confirmar";

const POR_VEZ = 40;

export function ListaProdutos({ produtos, categorias }) {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [status, setStatus] = useState("");
  const [limite, setLimite] = useState(POR_VEZ);
  const [excluindo, setExcluindo] = useState(null);
  const [ocupado, iniciar] = useTransition();

  const encontrados = produtos.filter(
    (p) =>
      combinaComBusca(p.nome, busca) &&
      (!categoria || p.categoriaId === categoria) &&
      (!status ||
        (status === "ativo" && p.ativo) ||
        (status === "inativo" && !p.ativo) ||
        (status === "destaque" && p.destaque)),
  );

  function confirmarExclusao() {
    iniciar(async () => {
      try {
        const r = await excluirProduto(excluindo.id);
        if (r.erro) avisar(r.erro, { erro: true });
        else avisar(r.aviso ?? "Produto excluído.", { erro: Boolean(r.aviso) });
      } catch {
        avisar("Sem conexão com o servidor. Tente de novo.", { erro: true });
      }
      setExcluindo(null);
    });
  }

  if (!produtos.length) {
    return (
      <div className="admin-vazio">
        <h2>Nenhum produto cadastrado</h2>
        <p>Cadastre o primeiro e ele aparece no site assim que você salvar.</p>
      </div>
    );
  }

  return (
    <>
      <div className="admin-filtros">
        <div className="busca">
          <Search size={20} aria-hidden />
          <input
            type="search"
            placeholder="Buscar pelo nome"
            aria-label="Buscar produto pelo nome"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <div className="campo">
          <select aria-label="Categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Todas as categorias</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </div>
        <div className="campo">
          <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Todos os status</option>
            <option value="ativo">Ativos</option>
            <option value="inativo">Inativos</option>
            <option value="destaque">Em destaque</option>
          </select>
        </div>
      </div>

      <p className="contagem" role="status">
        {encontrados.length === 1 ? "1 produto" : `${encontrados.length} produtos`}
      </p>

      {encontrados.length === 0 ? (
        <div className="admin-vazio">
          <h2>Nenhum produto com esses filtros</h2>
          <p>Mude a busca, a categoria ou o status.</p>
        </div>
      ) : (
        <ul className="admin-lista">
          {encontrados.slice(0, limite).map((p) => (
            <li key={p.id} className={p.ativo ? "" : "inativo"}>
              <div className="admin-foto">
                {p.foto ? <Image src={p.foto} alt="" fill sizes="64px" /> : <ImageOff size={24} aria-label="Sem foto" />}
              </div>
              <div className="admin-item-texto">
                <Link href={`/admin/produtos/${p.id}`}>{p.nome}</Link>
                <p>{[p.categoria, p.medidas].filter(Boolean).join(" · ")}</p>
              </div>
              <div className="admin-status">
                <span className={p.ativo ? "status-ativo" : "status-inativo"}>{p.ativo ? "Ativo" : "Inativo"}</span>
                {p.destaque && (
                  <span className="status-destaque">
                    <Star size={14} aria-hidden />
                    Destaque
                  </span>
                )}
              </div>
              <div className="admin-item-acoes">
                <Link className="botao-icone" href={`/admin/produtos/${p.id}`} aria-label={`Editar ${p.nome}`}>
                  <Pencil size={20} aria-hidden />
                </Link>
                <button
                  type="button"
                  className="botao-icone"
                  onClick={() => setExcluindo(p)}
                  aria-label={`Excluir ${p.nome}`}
                >
                  <Trash2 size={20} aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {encontrados.length > limite && (
        <div className="carregar-mais">
          <button type="button" className="botao botao-contorno" onClick={() => setLimite(limite + POR_VEZ)}>
            Carregar mais
          </button>
        </div>
      )}

      {excluindo && (
        <Confirmar
          titulo={`Excluir “${excluindo.nome}”?`}
          texto="O produto e as fotos dele serão apagados e não há como desfazer. Para só tirar do site, edite e marque como inativo."
          botao="Excluir produto"
          ocupado={ocupado}
          aoConfirmar={confirmarExclusao}
          aoCancelar={() => setExcluindo(null)}
        />
      )}
    </>
  );
}
