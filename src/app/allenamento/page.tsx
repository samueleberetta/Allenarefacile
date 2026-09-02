"use client";

import Image from "next/image";
import Link from "next/link";
import { DURATA_SEDUTA, SLOT, useSeduta } from "@/lib/seduta";
import { ETICHETTA_CATEGORIA } from "@/lib/fasi";
import { indiceDi } from "@/lib/indice";
import type { Categoria, SlotId } from "@/lib/tipi";

function Riga({
  esercizioId,
  durata,
  slot,
}: {
  esercizioId: string;
  durata: number;
  slot: SlotId;
}) {
  const { rimuovi, cambiaDurata, cambiaSlot, spostaSu, spostaGiu } =
    useSeduta();
  const e = indiceDi(esercizioId);
  if (!e) return null;

  return (
    <li className="flex gap-3 rounded-lg border border-stone-200 bg-white p-2.5">
      <Link
        href={`/esercizi/${e.id}`}
        className="relative hidden h-16 w-20 shrink-0 overflow-hidden rounded bg-stone-50 sm:block"
      >
        <Image
          src={`/schemi/thumb/${e.id}.webp`}
          alt=""
          fill
          sizes="80px"
          className="object-cover object-top"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <Link
          href={`/esercizi/${e.id}`}
          className="text-sm font-semibold text-stone-900 hover:underline"
        >
          {e.titolo}
        </Link>
        {e.materiali.length > 0 && (
          <p className="mt-0.5 truncate text-[12px] text-stone-400">
            {e.materiali.join(" · ")}
          </p>
        )}

        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-[12px] text-stone-500">
            <input
              type="number"
              min={1}
              max={60}
              value={durata}
              onChange={(ev) => cambiaDurata(e.id, Number(ev.target.value))}
              className="w-14 rounded border border-stone-200 px-1.5 py-1 text-[13px] font-semibold text-stone-900 outline-none focus:border-campo-600"
            />
            minuti
          </label>

          <select
            value={slot}
            onChange={(ev) => cambiaSlot(e.id, ev.target.value as SlotId)}
            className="rounded border border-stone-200 px-1.5 py-1 text-[12px] text-stone-600 outline-none focus:border-campo-600"
            aria-label="Sposta in un'altra fase"
          >
            {SLOT.map((s) => (
              <option key={s.id} value={s.id}>
                {s.n}. {s.breve}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex shrink-0 flex-col justify-between">
        <div className="flex gap-0.5">
          <button
            type="button"
            onClick={() => spostaSu(e.id)}
            aria-label="Sposta su"
            className="rounded px-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => spostaGiu(e.id)}
            aria-label="Sposta giu'"
            className="rounded px-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          >
            ↓
          </button>
        </div>
        <button
          type="button"
          onClick={() => rimuovi(e.id)}
          className="rounded px-1.5 py-0.5 text-[12px] font-medium text-stone-400 hover:bg-red-50 hover:text-red-600"
        >
          togli
        </button>
      </div>
    </li>
  );
}

export default function Pagina() {
  const {
    seduta,
    pronta,
    perSlot,
    minutiTotali,
    materialiTotali,
    modifica,
    svuota,
  } = useSeduta();

  if (!pronta) return null;

  const vuota = seduta.voci.length === 0;
  const sforato = minutiTotali > DURATA_SEDUTA;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-5 flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            La mia seduta
          </h1>
          <p className="mt-0.5 text-sm text-stone-500">
            {seduta.voci.length} esercizi ·{" "}
            <span className={sforato ? "font-semibold text-red-600" : ""}>
              {minutiTotali}′ su {DURATA_SEDUTA}′
            </span>
          </p>
        </div>

        {!vuota && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (confirm("Svuotare la seduta?")) svuota();
              }}
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-600 hover:border-red-300 hover:text-red-600"
            >
              Svuota
            </button>
            <Link
              href="/allenamento/stampa"
              className="rounded-lg bg-campo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-campo-700"
            >
              Stampa / PDF
            </Link>
          </div>
        )}
      </div>

      {vuota ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <p className="text-lg font-semibold text-stone-800">
            La seduta e&apos; vuota
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-stone-500">
            Vai al catalogo e aggiungi gli esercizi: si sistemano da soli nella
            fase giusta.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-campo-700"
          >
            Sfoglia gli esercizi
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-5 grid gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-bold tracking-wider text-stone-400 uppercase">
                Titolo della seduta
              </span>
              <input
                value={seduta.titolo}
                onChange={(e) => modifica({ titolo: e.target.value })}
                placeholder="es. Guida della palla e 1vs1"
                className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-campo-600"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[11px] font-bold tracking-wider text-stone-400 uppercase">
                  Data
                </span>
                <input
                  type="date"
                  value={seduta.data}
                  onChange={(e) => modifica({ data: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-campo-600"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-bold tracking-wider text-stone-400 uppercase">
                  Categoria
                </span>
                <select
                  value={seduta.categoria ?? ""}
                  onChange={(e) =>
                    modifica({
                      categoria: (e.target.value || null) as Categoria | null,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-campo-600"
                >
                  <option value="">—</option>
                  {Object.entries(ETICHETTA_CATEGORIA).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block sm:col-span-2">
              <span className="text-[11px] font-bold tracking-wider text-stone-400 uppercase">
                Obiettivi della seduta
              </span>
              <input
                value={seduta.obiettivi}
                onChange={(e) => modifica({ obiettivi: e.target.value })}
                placeholder="es. dominio della palla, attenzione, collaborazione"
                className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-campo-600"
              />
            </label>
          </div>

          <div className="space-y-4">
            {SLOT.map((s) => {
              const voci = perSlot(s.id);
              const minuti = voci.reduce((t, v) => t + v.durata, 0);
              return (
                <section
                  key={s.id}
                  className={`rounded-xl border ${s.bordo} ${s.colore} p-3`}
                >
                  <div className="mb-2 flex items-baseline gap-2 px-1">
                    <span
                      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[12px] font-bold ${s.testo}`}
                    >
                      {s.n}
                    </span>
                    <h2 className={`text-sm font-bold ${s.testo}`}>{s.label}</h2>
                    <span className={`ml-auto text-[12px] ${s.testo} opacity-70`}>
                      {minuti > 0 ? `${minuti}′` : `~${s.minutiTipo}′`}
                    </span>
                  </div>

                  {voci.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-white/80 bg-white/50 px-3 py-4 text-center text-[13px] text-stone-500">
                      {s.accetta.length === 0 ? (
                        "Fase libera: la partita finale non ha bisogno di schede."
                      ) : (
                        <>
                          Fase vuota —{" "}
                          <Link
                            href="/"
                            className="font-semibold text-stone-700 underline"
                          >
                            scegli un esercizio
                          </Link>
                        </>
                      )}
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {voci.map((v) => (
                        <Riga
                          key={v.esercizioId}
                          esercizioId={v.esercizioId}
                          durata={v.durata}
                          slot={v.slot}
                        />
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>

          {materialiTotali.length > 0 && (
            <div className="mt-5 rounded-xl border border-stone-200 bg-white p-4">
              <h2 className="text-[11px] font-bold tracking-wider text-stone-400 uppercase">
                Materiale da portare in campo
              </h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {materialiTotali.map((m) => (
                  <span
                    key={m}
                    className="rounded-full bg-stone-100 px-3 py-1 text-[13px] font-medium text-stone-700"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          )}

          <label className="mt-5 block">
            <span className="text-[11px] font-bold tracking-wider text-stone-400 uppercase">
              Osservazioni
            </span>
            <textarea
              value={seduta.note}
              onChange={(e) => modifica({ note: e.target.value })}
              rows={3}
              placeholder="Note da ricordare durante l'allenamento…"
              className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-campo-600"
            />
          </label>

          <div className="mt-5 flex justify-end">
            <Link
              href="/allenamento/stampa"
              className="rounded-lg bg-campo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-campo-700"
            >
              Stampa / salva come PDF
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
