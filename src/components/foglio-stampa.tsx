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
    <div className="border border-stone-300 px-2.5 py-1.5">
      <div className="text-[9px] font-bold tracking-wider text-stone-500 uppercase">
        {etichetta}
      </div>
      <div className="mt-0.5 text-[13px] font-medium text-stone-900">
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
        <p className="text-lg font-semibold text-stone-800">
          Non c&apos;e&apos; niente da stampare
        </p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white"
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
          className="text-sm font-medium text-stone-500 hover:text-stone-900"
        >
          ← Torna alla seduta
        </Link>

        <label className="ml-auto flex items-center gap-2 text-sm text-stone-600">
          <input
            type="checkbox"
            checked={conSchemi}
            onChange={(e) => setConSchemi(e.target.checked)}
            className="accent-campo-600"
          />
          Stampa anche gli schemi
        </label>

        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg bg-campo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-campo-700"
        >
          Stampa
        </button>
      </div>

      <article className="foglio mx-auto max-w-3xl border border-stone-200 bg-white p-8 shadow-sm">
        <header className="mb-4 flex items-baseline justify-between border-b-2 border-stone-900 pb-2">
          <h1 className="text-lg font-bold tracking-tight text-stone-900 uppercase">
            Unita&apos; di allenamento
          </h1>
          <span className="text-[11px] font-medium text-stone-500">
            AllenareFacile
          </span>
        </header>

        {seduta.titolo && (
          <p className="mb-3 text-xl font-bold text-stone-900">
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
                className="blocco-fase border border-stone-300"
              >
                <div className="flex items-baseline gap-2 border-b border-stone-300 bg-stone-50 px-2.5 py-1.5">
                  <span className="text-[10px] font-bold text-stone-500">
                    {s.n}
                  </span>
                  <h2 className="text-[12px] font-bold tracking-wide text-stone-900 uppercase">
                    {s.label}
                  </h2>
                  <span className="ml-auto text-[11px] font-semibold text-stone-600">
                    {minuti > 0 ? `${minuti}′` : `~${s.minutiTipo}′`}
                  </span>
                </div>

                {voci.length === 0 ? (
                  <p className="px-2.5 py-3 text-[12px] text-stone-400 italic">
                    Partita libera / defaticamento.
                  </p>
                ) : (
                  <div className="divide-y divide-stone-200">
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
                              className="h-28 w-36 shrink-0 rounded border border-stone-200 object-cover object-top"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline gap-2">
                              <h3 className="text-[13px] font-bold text-stone-900">
                                {sc.titolo}
                              </h3>
                              <span className="ml-auto shrink-0 text-[11px] font-semibold text-stone-600">
                                {v.durata}′
                              </span>
                            </div>
                            {sc.obiettivo && (
                              <p className="mt-0.5 text-[11px] text-stone-500">
                                {sc.obiettivo.replace(/\s+/g, " ").slice(0, 140)}
                              </p>
                            )}
                            {sc.svolgimento && (
                              <p className="mt-1 text-[11.5px] leading-snug text-stone-700">
                                {sc.svolgimento.replace(/\s+/g, " ")}
                              </p>
                            )}
                            {sc.materiali.length > 0 && (
                              <p className="mt-1 text-[10.5px] text-stone-400">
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

        <section className="blocco-fase mt-3 border border-stone-300">
          <div className="border-b border-stone-300 bg-stone-50 px-2.5 py-1.5 text-[12px] font-bold tracking-wide text-stone-900 uppercase">
            Osservazioni
          </div>
          <p className="min-h-16 px-2.5 py-2 text-[12px] whitespace-pre-line text-stone-700">
            {seduta.note}
          </p>
        </section>

        <footer className="mt-4 border-t border-stone-200 pt-2 text-[9px] text-stone-400">
          Esercizi tratti dalle dispense del corso allenatori CSI. Uso personale.
        </footer>
      </article>
    </div>
  );
}
