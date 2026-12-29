// Gera, a partir das 3 logos originais em /public, as versões usadas no site.
// Os originais não são alterados e o desenho não muda: o script só recorta as
// margens vazias e troca o fundo verde das logos brancas por transparência.
// Rode "npm run logos" se um dia trocar os arquivos originais.
import sharp from "sharp";

const ESCURO = "#024820";
const caminho = (arquivo) => new URL(`../public/${arquivo}`, import.meta.url).pathname;

/** Logo branca sobre fundo liso -> logo branca sobre fundo transparente. */
async function tirarFundo(arquivo) {
  const { data, info } = await sharp(caminho(arquivo))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const fundo = [data[0], data[1], data[2]];
  const eixo = fundo.map((c) => 255 - c);
  const tamanho = eixo.reduce((s, c) => s + c * c, 0);
  const saida = Buffer.alloc(info.width * info.height * 4, 255);
  for (let i = 0; i < info.width * info.height; i++) {
    let t = 0;
    for (let c = 0; c < 3; c++) t += (data[i * 3 + c] - fundo[c]) * eixo[c];
    // As pontas são cortadas para sumir com manchas de compressão do fundo.
    saida[i * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0, (t / tamanho - 0.06) / 0.9)));
  }
  return sharp(saida, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toBuffer()
    .then((png) => sharp(png).trim({ threshold: 0 }).png().toBuffer());
}

async function icone(folha, lado, raio, destino) {
  const fundo = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}"><rect width="100%" height="100%" rx="${raio}" fill="${ESCURO}"/></svg>`,
  );
  const area = Math.round(lado * 0.86);
  const desenho = await sharp(folha).resize(area, area, { fit: "inside" }).toBuffer();
  await sharp(fundo).composite([{ input: desenho }]).png().toFile(caminho(destino));
}

// Cabeçalho
const cabecalho = await sharp(caminho("Logo_Cinzaa.png"))
  .trim()
  .resize({ width: 720 })
  .png({ compressionLevel: 9 })
  .toFile(caminho("logo-cabecalho.png"));

// Rodapé
const simbolo = await tirarFundo("fundo_verde_logo_branca.png");
const rodape = await sharp(simbolo).png({ compressionLevel: 9 }).toFile(caminho("logo-rodape.png"));

// Folha decorativa e ícones do navegador
const folha = await tirarFundo("FUNDO_VERDE_FOLHA_BRANCA.png");
await sharp(folha).resize({ height: 700 }).webp({ quality: 85 }).toFile(caminho("folha.webp"));
await icone(folha, 64, 14, "icone.png");
await icone(folha, 512, 110, "icone-grande.png");
await icone(folha, 180, 0, "icone-apple.png");

// Imagem de compartilhamento (WhatsApp, Instagram, Facebook)
await sharp({ create: { width: 1200, height: 630, channels: 3, background: ESCURO } })
  .composite([{ input: await sharp(simbolo).resize({ height: 400 }).toBuffer() }])
  .png({ compressionLevel: 9 })
  .toFile(caminho("compartilhamento.png"));

console.log(`Logos prontas. Cabeçalho ${cabecalho.width}x${cabecalho.height}, rodapé ${rodape.width}x${rodape.height}.`);
