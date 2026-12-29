import Image from "next/image";
import Link from "next/link";
import { loja } from "@/lib/config";

export const metadata = { title: "Página não encontrada" };

export default function NaoEncontrada() {
  return (
    <main className="container pagina-aviso">
      <Image src="/logo-cabecalho.png" alt={loja.nome} width={240} height={60} />
      <h1>Página não encontrada</h1>
      <p>O endereço pode ter mudado ou estar incompleto.</p>
      <Link className="botao" href="/">
        Ir para o início
      </Link>
    </main>
  );
}
