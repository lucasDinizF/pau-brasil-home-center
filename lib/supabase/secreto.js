import "server-only";
import { createClient } from "@supabase/supabase-js";
import { ambiente } from "./ambiente";

/**
 * Cliente com a chave secreta: IGNORA a RLS.
 * Só pode ser usado no servidor e depois de exigirAdmin().
 */
export function clienteSecreto() {
  if (!ambiente.url || !ambiente.chaveSecreta) return null;
  return createClient(ambiente.url, ambiente.chaveSecreta, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
