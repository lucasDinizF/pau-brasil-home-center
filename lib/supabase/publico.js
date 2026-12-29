import "server-only";
import { createClient } from "@supabase/supabase-js";
import { ambiente, supabaseConfigurado } from "./ambiente";

let cliente;

/** Cliente de visitante, sem login: só enxerga o que a RLS libera ao público. */
export function clientePublico() {
  if (!supabaseConfigurado) return null;
  cliente ??= createClient(ambiente.url, ambiente.chavePublica, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cliente;
}
