import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Mantém o login do admin renovado. Não é aqui que a permissão é decidida:
// cada página e cada operação do admin faz a própria verificação (lib/admin.js).
export async function proxy(request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!/^https?:\/\/[^\s/]+/.test(url ?? "") || !chave) return NextResponse.next();

  let resposta = NextResponse.next({ request });
  const supabase = createServerClient(url, chave, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(lista) {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        resposta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  resposta.headers.set("Cache-Control", "private, no-store");
  return resposta;
}

export const config = { matcher: "/admin/:path*" };
