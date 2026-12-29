import { AvisoRapido } from "@/componentes/AvisoRapido";
import "./admin.css";

export const metadata = {
  title: { default: "Administração", template: "%s | Administração" },
  robots: { index: false, follow: false },
};

// O admin nunca pode ser guardado em cache.
export const dynamic = "force-dynamic";

export default function LayoutAdmin({ children }) {
  return (
    <>
      {children}
      <AvisoRapido />
    </>
  );
}
