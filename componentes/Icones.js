// Ícones próprios. Os demais (setas, lixeira etc.) vêm do pacote lucide-react.

export function IconeWhatsApp({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

export function IconeInstagram({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.3" />
      <path d="M17.4 6.6h.01" />
    </svg>
  );
}

const DESENHOS = {
  madeira: (
    <>
      <path d="M5 30 31 9l12 7-26 22z" />
      <path d="M5 30v5l12 8v-5M17 43l26-22v-5M5 30l12 8" />
      <path d="M14 29 32 14.500M20 31l16-13.500" />
    </>
  ),
  chapa: (
    <>
      <path d="M24 7 44 17 24 27 4 17z" />
      <path d="m4 24 20 10 20-10M4 31l20 10 20-10" />
    </>
  ),
  porta: (
    <>
      <path d="M11 43V6h26v37M5 43h38" />
      <path d="M17 12h14v10H17zM17 28h14v9H17z" />
      <path d="M33.500 25h.01" />
    </>
  ),
  janela: (
    <>
      <path d="M8 6h32v32H8zM24 6v32M8 22h32M5 43h38M8 38v5M40 38v5" />
    </>
  ),
  telhado: (
    <>
      <path d="M3 25 24 7l21 18" />
      <path d="M9 20v22h30V20M9 27h30M9 34.500h30M17 27v7.500M31 27v7.500M24 34.500V42M24 19v8" />
    </>
  ),
  ferragem: (
    <>
      <path d="M20 7H6v34h14M28 7h14v34H28" />
      <path d="M20 5h8v38h-8zM20 17.500h8M20 30.500h8" />
      <path d="M13 14h.01M13 24h.01M13 34h.01M35 14h.01M35 24h.01M35 34h.01" />
    </>
  ),
  acabamento: (
    <>
      <path d="M8 7h28v12H8z" />
      <path d="M36 13h6v13H23v5" />
      <path d="M20 31h6v12h-6z" />
    </>
  ),
  vedacao: (
    <>
      <path d="M17 19h14v24H17zM17 26h14M17 36h14" />
      <path d="m18 19 3-7h6l3 7M22 12l1-7h2l1 7" />
    </>
  ),
  ferramenta: (
    <>
      <path d="M9 9h20c6 0 9 3 10 8-3-2-6-3-10-3v4H9z" />
      <path d="M17 18h7v25h-7z" />
    </>
  ),
  piso: (
    <>
      <path d="M6 6h36v36H6zM6 18h36M6 30h36M18 6v12M31 18v12M15 30v12M32 30v12" />
    </>
  ),
  caixa: (
    <>
      <path d="m24 5 18 9v20l-18 9-18-9V14z" />
      <path d="m6 14 18 9 18-9M24 23v20" />
    </>
  ),
};

export function IconeCategoria({ nome, size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {DESENHOS[nome] ?? DESENHOS.caixa}
    </svg>
  );
}
