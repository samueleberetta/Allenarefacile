"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SLOT, useSeduta } from "@/lib/seduta";

/**
 * Barra fissa in basso. Deve rispondere a due domande sole, a colpo d'occhio:
 * quanto sono lungo, e quali fasi mi mancano ancora.
 *
 * Prima erano due barrette colorate senza etichetta e non si capiva cosa
 * fossero. Ora i minuti sono scritti a parole e le fasi sono cinque pallini
 * numerati, pieni se hanno almeno un esercizio.
 */
export function BarraSeduta() {
  const { seduta, pronta, minutiTotali, perSlot } = useSeduta();
  const percorso = usePathname();

  if (!pronta || seduta.voci.length === 0) return null;
  if (percorso.startsWith("/allenamento")) return null;

  const previsti = seduta.durataObiettivo;
  const pieno = Math.min(100, (minutiTotali / previsti) * 100);
  const sforato = minutiTotali > previsti;

  // la 5a fase non ha esercizi a catalogo: non ha senso segnalarla come vuota
  const mancanti = SLOT.filter(
    (s) => s.accetta.length > 0 && perSlot(s.id).length === 0,
  );

  const avviso = sforato
    ? `sfori di ${minutiTotali - previsti}′`
    : mancanti.length === 0
      ? "tutte le fasi coperte"
      : mancanti.length === 1
        ? `manca la fase ${mancanti[0].n}, ${mancanti[0].breve.toLowerCase()}`
        : `mancano ${mancanti.length} fasi`;

  return (
    <div className="no-stampa fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="titolo text-[17px] font-semibold">
              {seduta.voci.length}{" "}
              {seduta.voci.length === 1 ? "esercizio" : "esercizi"}
            </span>
            <span className="text-[14px] text-muted-foreground">
              <span
                className={`cifre ${sforato ? "text-destructive" : "text-foreground"}`}
              >
                {minutiTotali}′
              </span>{" "}
              di <span className="cifre">{previsti}′</span>
            </span>
            <span
              className={`truncate text-[13px] ${
                sforato ? "text-destructive" : "text-muted-foreground"
              }`}
            >
              · {avviso}
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={minutiTotali}
            aria-valuemin={0}
            aria-valuemax={previsti}
            aria-label="Minuti occupati dalla seduta"
            className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-border"
          >
            <div
              className={`h-full rounded-full transition-all ${
                sforato ? "bg-destructive" : "bg-primary"
              }`}
              style={{ width: `${pieno}%` }}
            />
          </div>
        </div>

        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          <span className="etichetta">Fasi</span>
          <div className="flex gap-1">
            {SLOT.map((s) => {
              const n = perSlot(s.id).length;
              return (
                <span
                  key={s.id}
                  title={`${s.n}. ${s.label} — ${
                    n === 0
                      ? "vuota"
                      : `${n} ${n === 1 ? "esercizio" : "esercizi"}`
                  }`}
                  className={`cifre grid h-6 w-6 place-items-center rounded-full text-[12px] ${
                    n > 0
                      ? `${s.pieno} text-white`
                      : "border border-border text-muted-foreground"
                  }`}
                >
                  {s.n}
                </span>
              );
            })}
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
