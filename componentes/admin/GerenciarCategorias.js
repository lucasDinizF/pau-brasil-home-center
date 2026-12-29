"use client";

import { useState, useTransition } from "react";
import { CircleAlert, Pencil, Plus, Trash2 } from "lucide-react";
import { excluirCategoria, salvarCategoria } from "@/app/admin/acoes";
import { avisar } from "@/componentes/AvisoRapido";
import { IconeCategoria } from "@/componentes/Icones";
import { ICONES } from "@/lib/opcoes";
import { Confirmar } from "./Confirmar";

const SEM_CONEXAO = { erro: "Sem conexão com o servidor. Tente de novo." };

function Editor({ categoria, aoTerminar }) {
  const [nome, setNome] = useState(categoria?.nome ?? "");
  const [icone, setIcone] = useState(categoria?.icone ?? "caixa");
  const [erro, setErro] = useState("");
  const [ocupado, iniciar] = useTransition();

  function salvar(e) {
    e.preventDefault();
    setErro("");
    iniciar(async () => {
      const r = await salvarCategoria(categoria?.id ?? null, { nome, icone }).catch(() => SEM_CONEXAO);
      if (r.erro) {
        setErro(r.erro);
        return;
      }
      avisar(categoria ? "Categoria salva." : "Categoria cadastrada.");
      aoTerminar();
    });
  }

  return (
    <form className="editor-categoria" onSubmit={salvar} noValidate>
      {erro && (
        <p className="erro-geral" role="alert">
          <CircleAlert size={20} aria-hidden />
          {erro}
        </p>
      )}
      <label className="campo">
        <span>Nome da categoria</span>
        <input value={nome} maxLength={60} autoFocus onChange={(e) => setNome(e.target.value)} />
      </label>
      <fieldset className="icones">
        <legend>Ícone</legend>
        {Object.entries(ICONES).map(([valor, rotulo]) => (
          <label key={valor} title={rotulo}>
            <input
              type="radio"
              name="icone"
              className="so-leitor"
              value={valor}
              checked={icone === valor}
              onChange={() => setIcone(valor)}
            />
            <IconeCategoria nome={valor} size={34} />
            <span className="so-leitor">{rotulo}</span>
          </label>
        ))}
      </fieldset>
      <div className="botoes">
        <button className="botao" disabled={ocupado}>
          {ocupado ? "Salvando…" : "Salvar"}
        </button>
        <button type="button" className="botao botao-contorno" disabled={ocupado} onClick={aoTerminar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

export function GerenciarCategorias({ categorias }) {
  const [editando, setEditando] = useState(null); // id da categoria ou "nova"
  const [excluindo, setExcluindo] = useState(null);
  const [ocupado, iniciar] = useTransition();
  const fechar = () => setEditando(null);

  function pedirExclusao(c) {
    if (c.total > 0) {
      avisar(`“${c.nome}” tem produtos. Mova ou exclua os produtos antes de excluir a categoria.`, { erro: true });
    } else {
      setExcluindo(c);
    }
  }
  function confirmarExclusao() {
    iniciar(async () => {
      const r = await excluirCategoria(excluindo.id).catch(() => SEM_CONEXAO);
      avisar(r.erro ?? "Categoria excluída.", { erro: Boolean(r.erro) });
      setExcluindo(null);
    });
  }

  return (
    <>
      <div className="admin-titulo">
        <h1>Categorias</h1>
        {editando !== "nova" && (
          <button type="button" className="botao" onClick={() => setEditando("nova")}>
            <Plus size={20} aria-hidden />
            Nova categoria
          </button>
        )}
      </div>
      {editando === "nova" && <Editor aoTerminar={fechar} />}

      {categorias.length === 0 ? (
        <div className="admin-vazio">
          <h2>Nenhuma categoria cadastrada</h2>
          <p>Cadastre a primeira para começar a incluir produtos.</p>
        </div>
      ) : (
        <ul className="admin-lista">
          {categorias.map((c) =>
            editando === c.id ? (
              <li key={c.id} className="editando">
                <Editor categoria={c} aoTerminar={fechar} />
              </li>
            ) : (
              <li key={c.id}>
                <div className="admin-foto admin-icone">
                  <IconeCategoria nome={c.icone} size={34} />
                </div>
                <div className="admin-item-texto">
                  <strong>{c.nome}</strong>
                  <p>{c.total === 1 ? "1 produto" : `${c.total} produtos`}</p>
                </div>
                <div className="admin-item-acoes">
                  <button
                    type="button"
                    className="botao-icone"
                    onClick={() => setEditando(c.id)}
                    aria-label={`Editar ${c.nome}`}
                  >
                    <Pencil size={20} aria-hidden />
                  </button>
                  <button
                    type="button"
                    className="botao-icone"
                    onClick={() => pedirExclusao(c)}
                    aria-label={`Excluir ${c.nome}`}
                  >
                    <Trash2 size={20} aria-hidden />
                  </button>
                </div>
              </li>
            ),
          )}
        </ul>
      )}

      {excluindo && (
        <Confirmar
          titulo={`Excluir a categoria “${excluindo.nome}”?`}
          texto="Ela sai do site na hora e não há como desfazer."
          botao="Excluir categoria"
          ocupado={ocupado}
          aoConfirmar={confirmarExclusao}
          aoCancelar={() => setExcluindo(null)}
        />
      )}
    </>
  );
}
