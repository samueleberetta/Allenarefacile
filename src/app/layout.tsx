import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SedutaProvider } from "@/lib/seduta";
import { Intestazione } from "@/components/intestazione";
import { BarraSeduta } from "@/components/barra-seduta";

export const metadata: Metadata = {
  title: "AllenareFacile — esercizi e sedute di allenamento",
  description:
    "Catalogo di esercizi di calcio filtrabili per fase, categoria e materiale. Componi la seduta in 5 fasi e stampala.",
};

export const viewport: Viewport = {
  themeColor: "#14804a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it">
      <body className="antialiased">
        <SedutaProvider>
          <Intestazione />
          <main className="spazio-barra">{children}</main>
          <BarraSeduta />
        </SedutaProvider>
      </body>
    </html>
  );
}
