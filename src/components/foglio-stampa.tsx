"use client";

import Link from "next/link";
import { useState } from "react";
import { DURATA_SEDUTA, SLOT, useSeduta } from "@/lib/seduta";
import { ETICHETTA_CATEGORIA } from "@/lib/fasi";

export type SchedaStampa = {
  titolo: string;
  obiettivo: string | null;
  svolgimento: string | null;
  materiali: string[];
  schema: string;
};

const dataItaliana = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("it-IT", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
};

function Campo({
  etichetta,
  valore,
}: {
  etichetta: string;
  valore: string;
}) {
  return (
    <div className="border border-border px-2.5 py-1.5">
      <div className="etichetta text-[9px]">
        {etichetta}
      </div>
      <div className="mt-0.5 text-[13px] font-semibold text-foreground">
        {valore || "—"}
      </div>
    </div>
  );
}

/**
 * Riproduce il modulo cartaceo "UNITA' DI ALLENAMENTO" delle dispense CSI:
 * intestazione con categoria/data/obiettivi/materiali, poi una riga per fase.
 */
export function Foglio({ schede }: { schede: Record<string, SchedaStampa> }) {
  const { seduta, pronta, perSlot, minutiTotali, materialiTotali } =
    useSeduta();
  const [conSchemi, setConSchemi] = useState(true);

  if (!pronta) return null;

  if (seduta.voci.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-foreground">
          Non c&apos;e&apos; niente da stampare
        </p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-2xl bg-foreground px-4 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          Vai al catalogo
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="no-stampa mb-5 flex flex-wrap items-center gap-3">
        <Link
          href="/allenamento"
          className="text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          ← Torna alla seduta
        </Link>

        <label className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={conSchemi}
            onChange={(e) => setConSchemi(e.target.checked)}
            className="accent-primary"
          />
          Stampa anche gli schemi
        </label>

        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-2xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Stampa
        </button>
      </div>

      <article className="foglio mx-auto max-w-3xl border border-border bg-card p-8 shadow-sm">
        <header className="mb-4 flex items-baseline justify-between border-b-2 border-foreground pb-2">
          <h1 className="titolo text-[22px] font-bold tracking-wide uppercase">
            Unita&apos; di allenamento
          </h1>
          <span className="text-[11px] font-medium text-muted-foreground">
            AllenareFacile
          </span>
        </header>

        {seduta.titolo && (
          <p className="titolo mb-3 text-[26px] leading-none font-bold">
            {seduta.titolo}
          </p>
        )}

        <div className="mb-4 grid grid-cols-2 gap-px sm:grid-cols-4">
          <Campo
            etichetta="Categoria"
            valore={
              seduta.categoria ? ETICHETTA_CATEGORIA[seduta.categoria] : ""
            }
          />
          <Campo etichetta="Data" valore={dataItaliana(seduta.data)} />
          <Campo
            etichetta="Durata"
            valore={`${minutiTotali}′ / ${DURATA_SEDUTA}′`}
          />
          <Campo
            etichetta="Esercizi"
            valore={String(seduta.voci.length)}
          />
        </div>

        <div className="mb-4 grid gap-px">
          <Campo etichetta="Obiettivi" valore={seduta.obiettivi} />
          <Campo etichetta="Materiali" valore={materialiTotali.join(", ")} />
        </div>

        <div className="space-y-3">
          {SLOT.map((s) => {
            const voci = perSlot(s.id);
            const minuti = voci.reduce((t, v) => t + v.durata, 0);
            if (voci.length === 0 && s.accetta.length > 0) return null;

            return (
              <section
                key={s.id}
                className="blocco-fase border border-border"
              >
                <div className="flex items-baseline gap-2 border-b border-border bg-muted px-2.5 py-1.5">
                  <span className="cifre text-[12px] text-muted-foreground">
                    {s.n}
                  </span>
                  <h2 className="titolo text-[14px] font-semibold tracking-wide uppercase">
                    {s.label}
                  </h2>
                  <span className="cifre ml-auto text-[13px]">
                    {minuti > 0 ? `${minuti}′` : `~${s.minutiTipo}′`}
                  </span>
                </div>

                {voci.length === 0 ? (
                  <p className="px-2.5 py-3 text-[12px] text-muted-foreground italic">
                    Partita libera / defaticamento.
                  </p>
                ) : (
                  <div className="divide-y divide-border">
                    {voci.map((v) => {
                      const sc = schede[v.esercizioId];
                      if (!sc) return null;
                      return (
                        <div
                          key={v.esercizioId}
                          className="blocco-fase flex gap-3 px-2.5 py-2.5"
                        >
                          {conSchemi && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={sc.schema}
                              alt=""
                              className="h-28 w-36 shrink-0 rounded border border-border object-cover object-top"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline gap-2">
                              <h3 className="titolo text-[16px] font-semibold">
                                {sc.titolo}
                              </h3>
                              <span className="cifre ml-auto shrink-0 text-[13px]">
                                {v.durata}′
                              </span>
                            </div>
                            {sc.obiettivo && (
                              <p className="mt-0.5 text-[11px] text-muted-foreground">
                                {sc.obiettivo.replace(/\s+/g, " ").slice(0, 140)}
                              </p>
                            )}
                            {sc.svolgimento && (
                              <p className="mt-1 text-[11.5px] leading-snug text-foreground">
                                {sc.svolgimento.replace(/\s+/g, " ")}
                              </p>
                            )}
                            {sc.materiali.length > 0 && (
                              <p className="mt-1 text-[10.5px] text-muted-foreground">
                                Materiale: {sc.materiali.join(", ")}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <section className="blocco-fase mt-3 border border-border">
          <div className="border-b border-border bg-muted px-2.5 py-1.5 text-[12px] font-bold tracking-wide text-foreground uppercase">
            Osservazioni
          </div>
          <p className="min-h-16 px-2.5 py-2 text-[12px] whitespace-pre-line text-foreground">
            {seduta.note}
          </p>
        </section>

        <footer className="mt-4 border-t border-border pt-2 text-[9px] text-muted-foreground">
          Esercizi tratti dalle dispense del corso allenatori CSI. Uso personale.
        </footer>
      </article>
    </div>
  );
}
