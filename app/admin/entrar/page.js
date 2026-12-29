import Image from "next/image";
import { redirect } from "next/navigation";
import { FormularioEntrar } from "@/componentes/admin/FormularioEntrar";
import { obterAdmin } from "@/lib/admin";
import { loja } from "@/lib/config";
import { supabaseConfigurado } from "@/lib/supabase/ambiente";

export const metadata = { title: "Entrar" };

export default async function PaginaEntrar() {
  if (await obterAdmin()) redirect("/admin");
  return (
    <main className="entrar">
      <div className="entrar-caixa">
        <Image src="/logo-cabecalho.png" alt={loja.nome} width={220} height={55} preload />
        <h1>Administração</h1>
        {supabaseConfigurado ? (
          <FormularioEntrar />
        ) : (
          <p>
            O Supabase ainda não foi configurado. Preencha as chaves no arquivo <code>.env.local</code> e reinicie o
            site. O passo a passo está no <code>README.md</code>.
          </p>
        )}
      </div>
    </main>
  );
}
