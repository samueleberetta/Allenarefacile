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
    <div className="no-stampa fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="titolo text-[17px] font-semibold">
              {seduta.voci.length}{" "}
              {seduta.voci.length === 1 ? "esercizio" : "esercizi"}
            </span>
            <span
              className={`cifre text-[15px] ${sforato ? "text-red-600" : "text-muted-foreground"}`}
            >
              {minutiTotali}′ / {DURATA_SEDUTA}′
            </span>
          </div>

          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div
              className={`h-full rounded-full transition-all ${
                sforato ? "bg-red-500" : "bg-primary"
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
                  perSlot(s.id).length ? s.pieno : "bg-border"
                }`}
              />
            ))}
          </div>
        </div>

        <Link
          href="/allenamento"
          className="titolo shrink-0 rounded-xl bg-primary px-5 py-2.5 text-[15px] font-semibold tracking-wide text-primary-foreground uppercase transition hover:bg-primary/90"
        >
          Vai alla seduta
        </Link>
      </div>
    </div>
  );
}
