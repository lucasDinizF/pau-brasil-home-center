import "server-only";

export const ambiente = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "",
  chavePublica: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "",
  chaveSecreta: process.env.SUPABASE_SECRET_KEY?.trim() ?? "",
};

const urlValida = /^https?:\/\/[^\s/]+/.test(ambiente.url);

/** Verdadeiro quando já dá para ler o catálogo. */
export const supabaseConfigurado = urlValida && Boolean(ambiente.chavePublica);

export function chavesFaltando() {
  const faltando = [];
  if (!urlValida) faltando.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!ambiente.chavePublica) faltando.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  if (!ambiente.chaveSecreta) faltando.push("SUPABASE_SECRET_KEY");
  return faltando;
}

/** Mostra, uma única vez por processo, quais chaves faltam. */
export function avisarChavesFaltando() {
  const faltando = chavesFaltando();
  if (!faltando.length || globalThis.__avisoSupabase) return;
  globalThis.__avisoSupabase = true;
  console.warn(
    [
      "",
      "======================================================================",
      " AVISO: o Supabase ainda não está totalmente configurado.",
      ` Falta preencher (ou está inválido): ${faltando.join(", ")}`,
      supabaseConfigurado
        ? " O catálogo funciona, mas o admin não consegue gerenciar fotos."
        : " O site abre normalmente, mas com o catálogo vazio e sem o admin.",
      " Copie o .env.example para .env.local, preencha e reinicie o site.",
      " O passo a passo está no README.md.",
      "======================================================================",
      "",
    ].join("\n"),
  );
}
