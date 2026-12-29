import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { clienteDaSessao } from "./supabase/sessao";

/**
 * Confere no servidor do Supabase se há login válido E se a pessoa está na
 * tabela "administradores". Estar logado não basta.
 */
export const obterAdmin = cache(async () => {
  const supabase = await clienteDaSessao();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const { data: admin } = await supabase
    .from("administradores")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  return admin ? { supabase, email: data.user.email } : null;
});

/** Para páginas: manda para o login quem não é administrador. */
export async function exigirAdminNaPagina() {
  const admin = await obterAdmin();
  if (!admin) redirect("/admin/entrar");
  return admin;
}
