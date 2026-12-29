import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { IconeInstagram } from "@/componentes/Icones";
import { loja } from "@/lib/config";
import { textoDoDia } from "@/lib/horarios";

export function Rodape() {
  return (
    <footer className="rodape">
      <div className="container rodape-grade">
        <Image className="rodape-logo" src="/logo-rodape.png" alt={loja.nome} width={788} height={554} sizes="170px" />

        <section aria-labelledby="rodape-contato">
          <h2 id="rodape-contato">Contato</h2>
          <ul>
            <li>
              <a href={loja.telefoneLink}>
                <Phone size={18} aria-hidden />
                {loja.telefone}
              </a>
            </li>
            <li>
              <a href={`mailto:${loja.email}`}>
                <Mail size={18} aria-hidden />
                {loja.email}
              </a>
            </li>
            <li>
              <a href={loja.instagram.link} target="_blank" rel="noopener noreferrer">
                <IconeInstagram size={18} />
                {loja.instagram.usuario}
              </a>
            </li>
            <li>
              <a href={loja.mapa.link} target="_blank" rel="noopener noreferrer">
                <MapPin size={18} aria-hidden />
                <span>
                  {loja.endereco.rua}, {loja.endereco.bairro}
                  <br />
                  {loja.endereco.cidade} - {loja.endereco.estado}
                </span>
              </a>
            </li>
          </ul>
        </section>

        <section aria-labelledby="rodape-horarios">
          <h2 id="rodape-horarios">Horários</h2>
          <dl>
            <dt>Segunda a sexta</dt>
            <dd>{textoDoDia(1)}</dd>
            <dt>Sábado</dt>
            <dd>{textoDoDia(6)}</dd>
            <dt>Domingo</dt>
            <dd>{textoDoDia(0)}</dd>
          </dl>
        </section>

        <section aria-labelledby="rodape-pagamento">
          <h2 id="rodape-pagamento">Pagamento</h2>
          <ul>
            {loja.pagamentos.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>
      </div>
      <div className="container rodape-base">
        <p>
          {loja.nome} · CNPJ {loja.cnpj}
        </p>
      </div>
    </footer>
  );
}
