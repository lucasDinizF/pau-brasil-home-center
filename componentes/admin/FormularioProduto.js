"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleAlert, ImagePlus, Star, X } from "lucide-react";
import { salvarProduto } from "@/app/admin/acoes";
import { avisar } from "@/componentes/AvisoRapido";
import { FOTO_TIPOS, FOTOS_POR_PRODUTO, SELOS, UNIDADES } from "@/lib/opcoes";
import { enviarFotos, prepararFoto } from "./envioDeFotos";

const EM_BRANCO = {
  nome: "",
  categoria_id: "",
  descricao: "",
  medidas: "",
  unidade: "unidade",
  selo: null,
  destaque: false,
  ativo: true,
};

function Campo({ nome, rotulo, ajuda, erro, children }) {
  const descricao = [ajuda && `${nome}-ajuda`, erro && `${nome}-erro`].filter(Boolean).join(" ");
  return (
    <div className={`campo ${erro ? "com-erro" : ""}`}>
      <label htmlFor={nome}>{rotulo}</label>
      {ajuda && (
        <p id={`${nome}-ajuda`} className="ajuda">
          {ajuda}
        </p>
      )}
      {children({
        id: nome,
        name: nome,
        "aria-invalid": erro ? true : undefined,
        "aria-describedby": descricao || undefined,
      })}
      {erro && (
        <p id={`${nome}-erro`} className="erro-campo">
          <CircleAlert size={16} aria-hidden />
          {erro}
        </p>
      )}
    </div>
  );
}

export function FormularioProduto({ id, categorias, inicial = EM_BRANCO, fotosIniciais = [], novo }) {
  const router = useRouter();
  const [dados, setDados] = useState(inicial);
  // foto: { url, caminho } já salva | { url, blob } nova. A primeira é a principal.
  const [fotos, setFotos] = useState(fotosIniciais);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [errosFotos, setErrosFotos] = useState([]);
  const [preparando, setPreparando] = useState(false);
  const [etapa, setEtapa] = useState("");
  const [alterado, setAlterado] = useState(false);
  const alerta = useRef(null);
  const ocupado = Boolean(etapa);

  // Avisa antes de fechar a aba com alterações não salvas.
  useEffect(() => {
    if (!alterado) return;
    const segurar = (e) => e.preventDefault();
    window.addEventListener("beforeunload", segurar);
    return () => window.removeEventListener("beforeunload", segurar);
  }, [alterado]);

  useEffect(() => {
    if (erroGeral) alerta.current?.focus();
  }, [erroGeral]);

  function mudar(campo, valor) {
    setDados((d) => ({ ...d, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
    setAlterado(true);
  }
  function mudarFotos(novas) {
    setFotos(novas);
    setAlterado(true);
  }

  async function escolherFotos(e) {
    const arquivos = [...e.target.files];
    e.target.value = "";
    if (!arquivos.length) return;
    const vagas = FOTOS_POR_PRODUTO - fotos.length;
    const problemas = [];
    const prontas = [];
    if (arquivos.length > vagas) problemas.push(`Cada produto pode ter até ${FOTOS_POR_PRODUTO} fotos.`);
    setPreparando(true);
    for (const arquivo of arquivos.slice(0, vagas)) {
      try {
        const blob = await prepararFoto(arquivo);
        prontas.push({ url: URL.createObjectURL(blob), blob });
      } catch (erro) {
        problemas.push(erro.message);
      }
    }
    setPreparando(false);
    setErrosFotos(problemas);
    if (prontas.length) {
      setFotos((atuais) => [...atuais, ...prontas]);
      setAlterado(true);
    }
  }

  async function salvar(e) {
    e.preventDefault();
    setErroGeral("");
    setErros({});
    setEtapa("Salvando…");
    try {
      const envio = await enviarFotos(id, fotos, setEtapa);
      setFotos(envio.fotos);
      if (envio.erro) {
        setErroGeral(envio.erro);
        return;
      }
      setEtapa("Salvando…");
      const r = await salvarProduto(id, dados, envio.fotos.map((f) => f.caminho));
      if (r.erro) {
        setErros(r.erros ?? {});
        setErroGeral(r.erro);
        return;
      }
      setAlterado(false);
      avisar(r.aviso ?? (novo ? "Produto cadastrado." : "Alterações salvas."), { erro: Boolean(r.aviso) });
      router.push("/admin");
    } catch {
      setErroGeral("Sem conexão com o servidor. Nada foi perdido: verifique a internet e salve de novo.");
    } finally {
      setEtapa("");
    }
  }

  if (!categorias.length) {
    return (
      <div className="admin-vazio">
        <h2>Cadastre uma categoria primeiro</h2>
        <p>Todo produto precisa de uma categoria.</p>
        <Link className="botao" href="/admin/categorias">
          Ir para categorias
        </Link>
      </div>
    );
  }

  return (
    <form className="formulario formulario-produto" onSubmit={salvar} noValidate>
      {erroGeral && (
        <p className="erro-geral" role="alert" tabIndex={-1} ref={alerta}>
          <CircleAlert size={20} aria-hidden />
          {erroGeral}
        </p>
      )}

      <fieldset disabled={ocupado}>
        <legend>Fotos</legend>
        <p className="ajuda">
          JPG, PNG ou WebP, até {FOTOS_POR_PRODUTO} fotos. As fotos grandes são reduzidas automaticamente.
        </p>
        <ul className="fotos">
          {fotos.map((f, i) => (
            <li key={f.url}>
              <div className="foto-previa">
                <Image src={f.url} alt={`Foto ${i + 1}`} fill sizes="180px" unoptimized={Boolean(f.blob)} />
                <button
                  type="button"
                  className="foto-remover"
                  onClick={() => mudarFotos(fotos.filter((_, j) => j !== i))}
                  aria-label={`Remover foto ${i + 1}`}
                >
                  <X size={18} aria-hidden />
                </button>
              </div>
              {i === 0 ? (
                <span className="foto-principal">
                  <Star size={16} aria-hidden />
                  Principal
                </span>
              ) : (
                <button
                  type="button"
                  className="botao-texto"
                  onClick={() => mudarFotos([f, ...fotos.filter((_, j) => j !== i)])}
                  aria-label={`Tornar a foto ${i + 1} principal`}
                >
                  Tornar principal
                </button>
              )}
            </li>
          ))}
          {fotos.length < FOTOS_POR_PRODUTO && (
            <li>
              <label className="foto-adicionar">
                <ImagePlus size={28} aria-hidden />
                {preparando ? "Preparando…" : "Adicionar fotos"}
                <input
                  type="file"
                  className="so-leitor"
                  accept={Object.keys(FOTO_TIPOS).join(",")}
                  multiple
                  disabled={preparando || ocupado}
                  onChange={escolherFotos}
                />
              </label>
            </li>
          )}
        </ul>
        <div role="alert">
          {errosFotos.map((erro) => (
            <p key={erro} className="erro-campo">
              <CircleAlert size={16} aria-hidden />
              {erro}
            </p>
          ))}
        </div>
      </fieldset>

      <fieldset disabled={ocupado}>
        <legend>Informações</legend>
        <Campo nome="nome" rotulo="Nome" erro={erros.nome}>
          {(p) => <input {...p} maxLength={120} value={dados.nome} onChange={(e) => mudar("nome", e.target.value)} />}
        </Campo>
        <div className="dupla">
          <Campo nome="categoria_id" rotulo="Categoria" erro={erros.categoria_id}>
            {(p) => (
              <select {...p} value={dados.categoria_id} onChange={(e) => mudar("categoria_id", e.target.value)}>
                <option value="">Escolha…</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            )}
          </Campo>
          <Campo nome="unidade" rotulo="Unidade de venda" erro={erros.unidade}>
            {(p) => (
              <select {...p} value={dados.unidade} onChange={(e) => mudar("unidade", e.target.value)}>
                {Object.keys(UNIDADES).map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            )}
          </Campo>
        </div>
        <div className="dupla">
          <Campo nome="medidas" rotulo="Medidas (opcional)" erro={erros.medidas}>
            {(p) => (
              <input {...p} maxLength={160} value={dados.medidas} onChange={(e) => mudar("medidas", e.target.value)} />
            )}
          </Campo>
          <Campo nome="selo" rotulo="Selo (opcional)" erro={erros.selo}>
            {(p) => (
              <select {...p} value={dados.selo ?? ""} onChange={(e) => mudar("selo", e.target.value || null)}>
                <option value="">Sem selo</option>
                {Object.entries(SELOS).map(([valor, texto]) => (
                  <option key={valor} value={valor}>
                    {texto}
                  </option>
                ))}
              </select>
            )}
          </Campo>
        </div>
        <Campo
          nome="descricao"
          rotulo="Descrição (opcional)"
          ajuda="O começo do texto aparece no card do catálogo. Não coloque preços."
          erro={erros.descricao}
        >
          {(p) => (
            <textarea
              {...p}
              rows={6}
              maxLength={5000}
              value={dados.descricao}
              onChange={(e) => mudar("descricao", e.target.value)}
            />
          )}
        </Campo>
      </fieldset>

      <fieldset disabled={ocupado}>
        <legend>Exibição</legend>
        <label className="opcao">
          <input type="checkbox" checked={dados.ativo} onChange={(e) => mudar("ativo", e.target.checked)} />
          <span>
            <strong>Ativo</strong>
            Aparece no site. Desmarque para esconder sem apagar.
          </span>
        </label>
        <label className="opcao">
          <input type="checkbox" checked={dados.destaque} onChange={(e) => mudar("destaque", e.target.checked)} />
          <span>
            <strong>Destaque</strong>
            Aparece também em “Produtos em destaque”, na página inicial.
          </span>
        </label>
      </fieldset>

      <div className="formulario-rodape">
        <button className="botao" disabled={ocupado || preparando}>
          {etapa || (novo ? "Cadastrar produto" : "Salvar alterações")}
        </button>
        <Link className="botao botao-contorno" href="/admin">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
