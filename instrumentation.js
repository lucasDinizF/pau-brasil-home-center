// Roda uma vez quando o servidor inicia.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { avisarChavesFaltando } = await import("./lib/supabase/ambiente");
    avisarChavesFaltando();
  }
}
