export default function Carregando() {
  return (
    <div className="container pagina-produto" role="status">
      <span className="so-leitor">Carregando produto…</span>
      <div className="produto" aria-hidden>
        <div className="esqueleto esqueleto-foto" />
        <div className="produto-info">
          <div className="esqueleto esqueleto-titulo" />
          <div className="esqueleto esqueleto-linha" />
          <div className="esqueleto esqueleto-linha" />
        </div>
      </div>
    </div>
  );
}
