export default function Carregando() {
  return (
    <div role="status">
      <span className="so-leitor">Carregando…</span>
      <div className="esqueleto esqueleto-titulo" />
      <div className="esqueleto" style={{ height: 320 }} />
    </div>
  );
}
