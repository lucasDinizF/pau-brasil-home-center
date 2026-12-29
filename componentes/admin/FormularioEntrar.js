"use client";

import { useActionState } from "react";
import { CircleAlert } from "lucide-react";
import { entrar } from "@/app/admin/acoes";

export function FormularioEntrar() {
  const [estado, acao, enviando] = useActionState(entrar, {});
  return (
    <form action={acao} className="formulario">
      {estado.erro && (
        <p className="erro-geral" role="alert">
          <CircleAlert size={20} aria-hidden />
          {estado.erro}
        </p>
      )}
      <label className="campo">
        <span>E-mail</span>
        <input name="email" type="email" autoComplete="username" required defaultValue={estado.email} />
      </label>
      <label className="campo">
        <span>Senha</span>
        <input name="senha" type="password" autoComplete="current-password" required />
      </label>
      <button className="botao" disabled={enviando}>
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
