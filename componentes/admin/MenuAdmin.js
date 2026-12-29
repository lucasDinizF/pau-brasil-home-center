"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function MenuAdmin() {
  const emCategorias = usePathname().startsWith("/admin/categorias");
  return (
    <nav className="admin-menu" aria-label="Administração">
      <Link href="/admin" aria-current={emCategorias ? undefined : "page"}>
        Produtos
      </Link>
      <Link href="/admin/categorias" aria-current={emCategorias ? "page" : undefined}>
        Categorias
      </Link>
    </nav>
  );
}
