"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DURATA_SEDUTA, SLOT, useSeduta } from "@/lib/seduta";

/** barra fissa in basso: quanti esercizi, quanti minuti, quali fasi mancano */
export function BarraSeduta() {
  const { seduta, pronta, minutiTotali, perSlot } = useSeduta();
  const percorso = usePathname();

  if (!pronta || seduta.voci.length === 0) return null;
  if (percorso.startsWith("/allenamento")) return null;

  const pieno = Math.min(100, (minutiTotali / DURATA_SEDUTA) * 100);
  const sforato = minutiTotali > DURATA_SEDUTA;

  return (
    <div className="no-stampa fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-stone-900">
              {seduta.voci.length}{" "}
              {seduta.voci.length === 1 ? "esercizio" : "esercizi"}
            </span>
            <span
              className={`text-sm font-medium ${
                sforato ? "text-red-600" : "text-stone-500"
              }`}
            >
              {minutiTotali}′ / {DURATA_SEDUTA}′
            </span>
          </div>

          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
            <div
              className={`h-full rounded-full transition-all ${
                sforato ? "bg-red-500" : "bg-campo-600"
              }`}
              style={{ width: `${pieno}%` }}
            />
          </div>

          <div className="mt-1.5 flex gap-1">
            {SLOT.map((s) => (
              <span
                key={s.id}
                title={`${s.label}: ${perSlot(s.id).length} esercizi`}
                className={`h-1.5 flex-1 rounded-full ${
                  perSlot(s.id).length ? s.pieno : "bg-stone-200"
                }`}
              />
            ))}
          </div>
        </div>

        <Link
          href="/allenamento"
          className="shrink-0 rounded-lg bg-campo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-campo-700"
        >
          Vai alla seduta
        </Link>
      </div>
    </div>
  );
}
