"use client";

export default function ErroAdmin({ retry }) {
  return (
    <div className="pagina-aviso">
      <h1>Não foi possível carregar os dados</h1>
      <p>
        Verifique a internet e tente de novo. Se for o primeiro acesso, confira se o arquivo SQL já foi executado no
        Supabase.
      </p>
      <button type="button" className="botao" onClick={() => retry()}>
        Tentar de novo
      </button>
    </div>
  );
}
