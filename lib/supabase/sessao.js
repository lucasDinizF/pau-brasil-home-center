import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { ambiente, supabaseConfigurado } from "./ambiente";

/** Cliente com o login de quem está usando o admin. A RLS continua valendo. */
export async function clienteDaSessao() {
  if (!supabaseConfigurado) return null;
  const cookieStore = await cookies();
  return createServerClient(ambiente.url, ambiente.chavePublica, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(lista) {
        try {
          lista.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Páginas não podem gravar cookies; o proxy.js cuida de renovar a sessão.
        }
      },
    },
  });
}
