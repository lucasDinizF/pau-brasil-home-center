"use client";

import { autorizarEnvioDeFotos } from "@/app/admin/acoes";
import { FOTO_MAX_BYTES, FOTO_MAX_ORIGINAL, FOTO_TIPOS } from "@/lib/opcoes";

const LADO_MAXIMO = 1600;

const paraBlob = (tela, tipo, qualidade) =>
  new Promise((resolver) => tela.toBlob(resolver, tipo, qualidade));

/**
 * Reduz a foto no próprio aparelho antes de enviar: gasta menos internet e
 * espaço. Também apaga dados escondidos da câmera, como a localização.
 * Lança um erro com mensagem pronta para mostrar.
 */
export async function prepararFoto(arquivo) {
  if (!Object.hasOwn(FOTO_TIPOS, arquivo.type)) {
    throw new Error(`“${arquivo.name}” não é JPG, PNG ou WebP.`);
  }
  if (arquivo.size > FOTO_MAX_ORIGINAL) {
    throw new Error(`“${arquivo.name}” passa de 25 MB. Escolha uma foto menor.`);
  }

  let imagem;
  try {
    imagem = await createImageBitmap(arquivo);
  } catch {
    throw new Error(`Não foi possível abrir “${arquivo.name}”. O arquivo pode estar danificado.`);
  }
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height));
  const tela = document.createElement("canvas");
  tela.width = Math.max(1, Math.round(imagem.width * escala));
  tela.height = Math.max(1, Math.round(imagem.height * escala));
  tela.getContext("2d").drawImage(imagem, 0, 0, tela.width, tela.height);
  imagem.close();

  // Navegadores que não geram WebP devolvem PNG; nesse caso, usa o tipo original.
  let blob = await paraBlob(tela, "image/webp", 0.85);
  if (blob?.type !== "image/webp") blob = await paraBlob(tela, arquivo.type, 0.85);
  if (!blob || !Object.hasOwn(FOTO_TIPOS, blob.type)) {
    throw new Error(`Não foi possível preparar “${arquivo.name}”.`);
  }
  if (blob.size > FOTO_MAX_BYTES) {
    throw new Error(`“${arquivo.name}” continua com mais de 5 MB. Escolha uma foto menor.`);
  }
  return blob;
}

/** Envia as fotos novas e devolve a lista completa, agora com o caminho de cada uma. */
export async function enviarFotos(produtoId, fotos, aoAvancar) {
  const novas = fotos.filter((f) => !f.caminho);
  if (!novas.length) return { fotos };

  const autorizacao = await autorizarEnvioDeFotos(produtoId, novas.map((f) => f.blob.type));
  if (autorizacao.erro) return { fotos, ...autorizacao };

  // Só é baixado na hora de enviar; usa apenas a chave pública.
  const { createClient } = await import("@supabase/supabase-js");
  const { storage } = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL.trim(),
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.trim(),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const caminhos = new Map();
  let erro = null;
  for (const [i, foto] of novas.entries()) {
    aoAvancar(`Enviando foto ${i + 1} de ${novas.length}…`);
    const { caminho, token } = autorizacao.envios[i];
    const { error } = await storage
      .from("produtos")
      .uploadToSignedUrl(caminho, token, foto.blob, { contentType: foto.blob.type, cacheControl: "31536000" });
    if (error) {
      console.error("Envio de foto:", error);
      erro = `A foto ${i + 1} não foi enviada. Verifique a internet e salve de novo.`;
      break;
    }
    caminhos.set(foto.url, caminho);
  }
  // As que já subiram guardam o caminho e não são reenviadas na próxima tentativa.
  return { fotos: fotos.map((f) => (caminhos.has(f.url) ? { ...f, caminho: caminhos.get(f.url) } : f)), erro };
}
