"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSeduta } from "@/lib/seduta";

export function Intestazione() {
  const { seduta, pronta } = useSeduta();
  const percorso = usePathname();
  const n = seduta.voci.length;

  const voce = (href: string, testo: string, attivo: boolean) => (
    <Link
      href={href}
      className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
        attivo
          ? "bg-campo-100 text-campo-800"
          : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
      }`}
    >
      {testo}
    </Link>
  );

  return (
    <header className="no-stampa sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4">
        <Link href="/" className="mr-auto flex items-center gap-2">
          <span
            aria-hidden
            className="grid h-8 w-8 place-items-center rounded-lg bg-campo-600 text-base"
          >
            ⚽
          </span>
          <span className="text-[15px] font-bold tracking-tight text-stone-900">
            Allenare<span className="text-campo-600">Facile</span>
          </span>
        </Link>

        {voce("/", "Esercizi", percorso === "/")}

        <Link
          href="/allenamento"
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
            percorso.startsWith("/allenamento")
              ? "bg-campo-100 text-campo-800"
              : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
          }`}
        >
          <span className="hidden sm:inline">Il mio allenamento</span>
          <span className="sm:hidden">Seduta</span>
          {pronta && n > 0 && (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-campo-600 px-1.5 text-xs font-bold text-white">
              {n}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
