import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Outfit } from "next/font/google";
import "./globals.css";
import { SedutaProvider } from "@/lib/seduta";
import { Intestazione } from "@/components/intestazione";
import { BarraSeduta } from "@/components/barra-seduta";

const testo = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--carattere-testo",
});

/* il mono serve ai numeri — minuti, numero di fase, totali — cosi' le cifre
   restano incolonnate e non ballano quando cambiano */
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--carattere-mono",
});

export const metadata: Metadata = {
  title: "AllenareFacile — esercizi e sedute di allenamento",
  description:
    "Catalogo di esercizi di calcio filtrabili per fase, categoria e materiale. Componi la seduta in 5 fasi e stampala.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf6" },
    { media: "(prefers-color-scheme: dark)", color: "#070d0a" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it" className={`${testo.variable} ${mono.variable}`}>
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
