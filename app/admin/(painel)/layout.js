import Image from "next/image";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { sair } from "../acoes";
import { MenuAdmin } from "@/componentes/admin/MenuAdmin";
import { exigirAdminNaPagina } from "@/lib/admin";

// Cada página também chama exigirAdminNaPagina(): o layout sozinho não protege.
export default async function LayoutPainel({ children }) {
  await exigirAdminNaPagina();
  return (
    <>
      <header className="admin-topo">
        <div className="container">
          <Link href="/admin" className="admin-logo">
            <Image src="/logo-cabecalho.png" alt="Painel da loja" width={150} height={38} preload />
          </Link>
          <MenuAdmin />
          <div className="admin-topo-acoes">
            <a className="botao-icone" href="/" target="_blank" aria-label="Ver o site em nova aba" title="Ver o site">
              <ExternalLink size={22} aria-hidden />
            </a>
            <form action={sair}>
              <button className="botao botao-contorno">
                <LogOut size={18} aria-hidden />
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="container admin-conteudo">{children}</main>
    </>
  );
}
