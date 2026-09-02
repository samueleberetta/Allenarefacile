"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSeduta } from "@/lib/seduta";

/* segno del campo: due linee e il cerchio di centro. Un marchio del mestiere,
   non un'emoji dentro un quadratino. */
function Segno() {
  return (
    <svg
      viewBox="0 0 28 20"
      aria-hidden
      className="h-5 w-7 text-primary"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <rect x="0.8" y="0.8" width="26.4" height="18.4" rx="1.5" />
      <path d="M14 1v18" />
      <circle cx="14" cy="10" r="3.6" />
      <path d="M0.8 6.5h4v7h-4M27.2 6.5h-4v7h4" />
    </svg>
  );
}

export function Intestazione() {
  const { seduta, pronta } = useSeduta();
  const percorso = usePathname();
  const n = seduta.voci.length;

  const attivo = (href: string) =>
    href === "/" ? percorso === "/" : percorso.startsWith(href);

  const voce = (href: string, testo: string) => (
    <Link
      href={href}
      className={`titolo relative py-1 text-[15px] font-semibold tracking-wide uppercase transition ${
        attivo(href)
          ? "text-foreground"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {testo}
      {attivo(href) && (
        <span className="absolute inset-x-0 -bottom-px h-0.5 bg-primary" />
      )}
    </Link>
  );

  return (
    <header className="no-stampa sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="mr-auto flex items-center gap-2.5">
          <Segno />
          <span className="titolo text-[19px] leading-none font-bold tracking-[0.02em] uppercase">
            Allenare<span className="text-primary">Facile</span>
          </span>
        </Link>

        {voce("/", "Esercizi")}

        <Link
          href="/allenamento"
          className={`titolo relative flex items-center gap-2 py-1 text-[15px] font-semibold tracking-wide uppercase transition ${
            attivo("/allenamento")
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          La seduta
          {pronta && n > 0 && (
            <span className="cifre grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[12px] text-primary-foreground">
              {n}
            </span>
          )}
          {attivo("/allenamento") && (
            <span className="absolute inset-x-0 -bottom-px h-0.5 bg-primary" />
          )}
        </Link>
      </div>
    </header>
  );
}
