"use server";

// Operações do admin. Toda função exportada aqui pode ser chamada pela internet,
// por isso TODAS começam verificando o administrador no servidor.

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { obterAdmin } from "@/lib/admin";
import { BUCKET } from "@/lib/fotos";
import { FOTO_TIPOS, FOTOS_POR_PRODUTO } from "@/lib/opcoes";
import { clienteDaSessao } from "@/lib/supabase/sessao";
import { clienteSecreto } from "@/lib/supabase/secreto";
import { criarSlug } from "@/lib/texto";
import { ehImagemPermitida, ehUuid, validarCategoria, validarProduto } from "@/lib/validacao";

const SEM_ACESSO = { erro: "Sua sessão terminou. Entre de novo para continuar.", semAcesso: true };
const SEM_CHAVE = { erro: "Falta a chave secreta (SUPABASE_SECRET_KEY) para gerenciar as fotos." };

/** Traduz erros do banco e registra o detalhe no terminal. */
function falha(contexto, error, mensagem = "Não foi possível salvar. Tente de novo em instantes.") {
  console.error(`[Admin] ${contexto}:`, error?.message ?? error);
  if (error?.code === "42501") return { erro: "Você não tem permissão para fazer isso." };
  return { erro: mensagem };
}

const atualizarSite = () => revalidatePath("/", "layout");

// ---------------------------------------------------------------- Login

export async function entrar(_anterior, formulario) {
  const email = String(formulario.get("email") ?? "").trim();
  const senha = String(formulario.get("senha") ?? "");
  if (!email || !senha) return { erro: "Preencha o e-mail e a senha.", email };

  const supabase = await clienteDaSessao();
  if (!supabase) return { erro: "O Supabase ainda não foi configurado. Veja o README.md.", email };

  const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (error) {
    if (error.code === "invalid_credentials") return { erro: "E-mail ou senha incorretos.", email };
    if (error.code === "email_not_confirmed") {
      return { erro: "Este e-mail ainda não foi confirmado no painel do Supabase.", email };
    }
    if (error.status === 429) return { erro: "Muitas tentativas. Espere alguns minutos.", email };
    return { ...falha("Login", error, "Não foi possível entrar agora. Tente de novo em instantes."), email };
  }

  const { data: admin, error: erroAdmin } = await supabase
    .from("administradores")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!admin) {
    await supabase.auth.signOut({ scope: "local" });
    if (erroAdmin) return { ...falha("Consulta de administradores", erroAdmin, "Não foi possível verificar seu acesso. O SQL do projeto já foi executado?"), email };
    return { erro: "Este usuário não é administrador da loja.", email };
  }
  redirect("/admin");
}

export async function sair() {
  const supabase = await clienteDaSessao();
  await supabase?.auth.signOut({ scope: "local" });
  redirect("/admin/entrar");
}

// ---------------------------------------------------------------- Fotos

/** Autoriza o navegador a enviar fotos direto para o Storage (uma URL por foto). */
export async function autorizarEnvioDeFotos(produtoId, tipos) {
  const admin = await obterAdmin();
  if (!admin) return SEM_ACESSO;
  if (!ehUuid(produtoId) || !Array.isArray(tipos) || tipos.length > FOTOS_POR_PRODUTO) {
    return { erro: "Envio de fotos inválido." };
  }
  if (!tipos.every((t) => typeof t === "string" && Object.hasOwn(FOTO_TIPOS, t))) {
    return { erro: "Use apenas fotos JPG, PNG ou WebP." };
  }

  const envios = [];
  for (const tipo of tipos) {
    const caminho = `${produtoId}/${randomUUID()}.${FOTO_TIPOS[tipo]}`;
    // Usa o login do admin: a RLS do Storage também confere a permissão.
    const { data, error } = await admin.supabase.storage.from(BUCKET).createSignedUploadUrl(caminho);
    if (error) return falha("Autorização de envio", error, "Não foi possível preparar o envio das fotos.");
    envios.push({ caminho, token: data.token });
  }
  return { envios };
}

/** Lê o começo de cada foto nova no Storage e confirma que é uma imagem. */
async function conferirFotos(storage, caminhos) {
  const resultados = await Promise.all(
    caminhos.map(async (caminho) => {
      const { data, error } = await storage.download(caminho);
      return !error && ehImagemPermitida(await data.slice(0, 16).arrayBuffer());
    }),
  );
  return resultados.every(Boolean);
}

/** Apaga da pasta do produto todo arquivo que não estiver em "manter". */
async function limparPasta(produtoId, manter = []) {
  const secreto = clienteSecreto();
  if (!secreto) return false;
  const storage = secreto.storage.from(BUCKET);
  const { data, error } = await storage.list(produtoId, { limit: 1000 });
  if (error) {
    falha("Listagem de fotos", error);
    return false;
  }
  const sobrando = data.map((f) => `${produtoId}/${f.name}`).filter((c) => !manter.includes(c));
  if (!sobrando.length) return true;
  const { error: erroRemocao } = await storage.remove(sobrando);
  if (erroRemocao) falha("Remoção de fotos", erroRemocao);
  return !erroRemocao;
}

// ---------------------------------------------------------------- Produtos

async function slugLivre(supabase, tabela, nome, id) {
  const base = criarSlug(nome) || "item";
  const { data, error } = await supabase.from(tabela).select("id, slug").like("slug", `${base}%`);
  if (error) throw error;
  const usados = new Set(data.filter((l) => l.id !== id).map((l) => l.slug));
  let slug = base;
  for (let n = 2; usados.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

export async function salvarProduto(id, entrada, fotos) {
  const admin = await obterAdmin();
  if (!admin) return SEM_ACESSO;

  if (!ehUuid(id)) return { erro: "Produto inválido." };
  const { dados, erros } = validarProduto(entrada);
  if (erros) return { erro: "Confira os campos destacados.", erros };

  const formatoDaFoto = new RegExp(`^${id}/[0-9a-f-]{36}\\.(jpg|png|webp)$`);
  if (
    !Array.isArray(fotos) ||
    fotos.length > FOTOS_POR_PRODUTO ||
    new Set(fotos).size !== fotos.length ||
    !fotos.every((f) => typeof f === "string" && formatoDaFoto.test(f))
  ) {
    return { erro: "Há um problema com as fotos. Recarregue a página e tente de novo." };
  }

  const secreto = clienteSecreto();
  if (!secreto) return SEM_CHAVE;
  const { supabase } = admin;

  try {
    const { data: atual, error } = await supabase
      .from("produtos")
      .select("slug, fotos(caminho)")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;

    const jaSalvas = new Set(atual?.fotos.map((f) => f.caminho));
    const novas = fotos.filter((f) => !jaSalvas.has(f));
    if (!(await conferirFotos(secreto.storage.from(BUCKET), novas))) {
      return { erro: "Uma das fotos não chegou direito ou não é uma imagem válida. Remova-a e envie de novo." };
    }

    // O endereço do produto não muda ao editar, para não quebrar links já enviados.
    dados.slug = atual?.slug ?? (await slugLivre(supabase, "produtos", dados.nome, id));

    const { error: erroSalvar } = await supabase.rpc("salvar_produto", {
      p_id: id,
      p_dados: dados,
      p_fotos: fotos,
    });
    if (erroSalvar) throw erroSalvar;
  } catch (error) {
    if (error.code === "23503") {
      return { erro: "Esta categoria não existe mais.", erros: { categoria_id: "Escolha outra categoria." } };
    }
    return falha("Salvar produto", error);
  }

  atualizarSite();
  const limpou = await limparPasta(id, fotos);
  return { ok: true, aviso: limpou ? null : "Produto salvo, mas uma foto removida continua no Storage." };
}

export async function excluirProduto(id) {
  const admin = await obterAdmin();
  if (!admin) return SEM_ACESSO;
  if (!ehUuid(id)) return { erro: "Produto inválido." };
  if (!clienteSecreto()) return SEM_CHAVE;

  const { data, error } = await admin.supabase.from("produtos").delete().eq("id", id).select("id");
  if (error) return falha("Excluir produto", error, "Não foi possível excluir o produto. Tente de novo.");
  if (!data.length) return { erro: "Este produto já tinha sido excluído." };

  atualizarSite();
  const limpou = await limparPasta(id);
  return { ok: true, aviso: limpou ? null : "Produto excluído, mas as fotos dele continuam no Storage." };
}

// ---------------------------------------------------------------- Categorias

export async function salvarCategoria(id, entrada) {
  const admin = await obterAdmin();
  if (!admin) return SEM_ACESSO;
  if (id !== null && !ehUuid(id)) return { erro: "Categoria inválida." };
  const { dados, erro } = validarCategoria(entrada);
  if (erro) return { erro };

  const { supabase } = admin;
  try {
    let resposta;
    if (id) {
      resposta = await supabase.from("categorias").update(dados).eq("id", id).select("id");
    } else {
      const { data: ultima, error } = await supabase
        .from("categorias")
        .select("ordem")
        .order("ordem", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      const slug = await slugLivre(supabase, "categorias", dados.nome);
      resposta = await supabase
        .from("categorias")
        .insert({ ...dados, slug, ordem: (ultima?.ordem ?? 0) + 1 })
        .select("id");
    }
    if (resposta.error) throw resposta.error;
    if (!resposta.data.length) return { erro: "Esta categoria não existe mais." };
  } catch (error) {
    if (error.code === "23505") return { erro: "Já existe uma categoria com esse nome." };
    return falha("Salvar categoria", error);
  }
  atualizarSite();
  return { ok: true };
}

export async function excluirCategoria(id) {
  const admin = await obterAdmin();
  if (!admin) return SEM_ACESSO;
  if (!ehUuid(id)) return { erro: "Categoria inválida." };

  const { data, error } = await admin.supabase.from("categorias").delete().eq("id", id).select("id");
  if (error?.code === "23503") {
    return { erro: "Esta categoria tem produtos. Mova ou exclua os produtos antes." };
  }
  if (error) return falha("Excluir categoria", error, "Não foi possível excluir a categoria. Tente de novo.");
  if (!data.length) return { erro: "Esta categoria já tinha sido excluída." };
  atualizarSite();
  return { ok: true };
}
