/** @type {import('next').NextConfig} */

// As fotos só podem vir do Storage do Supabase configurado.
function origemDasFotos() {
  const padrao = { protocol: "https", hostname: "*.supabase.co" };
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
    return { protocol: url.protocol.replace(":", ""), hostname: url.hostname, port: url.port };
  } catch {
    return padrao;
  }
}

const fotos = origemDasFotos();
const supabaseLocal = ["localhost", "127.0.0.1"].includes(fotos.hostname);

const nextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [{ ...fotos, pathname: "/storage/v1/object/public/produtos/**" }],
    // Só é ligado para quem roda o Supabase no próprio computador.
    dangerouslyAllowLocalIP: supabaseLocal,
    // Cada arquivo de foto tem um nome único, então pode ficar em cache por 30 dias.
    minimumCacheTTL: 2592000,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
