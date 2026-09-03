"use client";

import Image from "next/image";
import Link from "next/link";
import { SLOT, useSeduta } from "@/lib/seduta";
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
    <li className="flex gap-3 rounded-2xl border border-border bg-card p-2.5">
      <Link
        href={`/esercizi/${e.id}`}
        className="relative hidden h-16 w-20 shrink-0 overflow-hidden rounded bg-muted sm:block"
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
          className="titolo text-[17px] font-semibold hover:text-primary"
        >
          {e.titolo}
        </Link>
        {e.materiali.length > 0 && (
          <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
            {e.materiali.join(" · ")}
          </p>
        )}

        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <input
              type="number"
              min={1}
              max={60}
              value={durata}
              onChange={(ev) => cambiaDurata(e.id, Number(ev.target.value))}
              className="w-14 rounded border border-border px-1.5 py-1 text-[13px] font-semibold text-foreground outline-none focus:border-primary"
            />
            minuti
          </label>

          <select
            value={slot}
            onChange={(ev) => cambiaSlot(e.id, ev.target.value as SlotId)}
            className="rounded border border-border px-1.5 py-1 text-[12px] text-muted-foreground outline-none focus:border-primary"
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
            className="rounded px-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => spostaGiu(e.id)}
            aria-label="Sposta giu'"
            className="rounded px-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            ↓
          </button>
        </div>
        <button
          type="button"
          onClick={() => rimuovi(e.id)}
          className="rounded px-1.5 py-0.5 text-[12px] font-medium text-muted-foreground hover:bg-red-50 hover:text-red-600"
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
    cambiaDurataObiettivo,
    svuota,
  } = useSeduta();

  if (!pronta) return null;

  const vuota = seduta.voci.length === 0;
  const previsti = seduta.durataObiettivo;
  const sforato = minutiTotali > previsti;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-5 flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="titolo text-[38px] leading-none font-bold tracking-tight">
            La mia seduta
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {seduta.voci.length} esercizi ·{" "}
            <span className={sforato ? "font-semibold text-destructive" : ""}>
              {minutiTotali}′ su {previsti}′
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
              className="rounded-2xl border border-border bg-card px-3 py-2 text-sm font-medium text-muted-foreground hover:border-red-300 hover:text-red-600"
            >
              Svuota
            </button>
            <Link
              href="/allenamento/stampa"
              className="rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Stampa / PDF
            </Link>
          </div>
        )}
      </div>

      {vuota ? (
        <div className="rounded-[var(--radius)] border border-dashed border-border bg-card p-10 text-center">
          <p className="titolo text-[22px] font-semibold">
            La seduta e&apos; vuota
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Vai al catalogo e aggiungi gli esercizi: si sistemano da soli nella
            fase giusta.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-2xl bg-foreground px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Sfoglia gli esercizi
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-5 grid gap-3 rounded-[var(--radius)] border border-border bg-card p-4 sm:grid-cols-2">
            <label className="block">
              <span className="etichetta">
                Titolo della seduta
              </span>
              <input
                value={seduta.titolo}
                onChange={(e) => modifica({ titolo: e.target.value })}
                placeholder="es. Guida della palla e 1vs1"
                className="mt-1 w-full rounded-2xl border border-border px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="etichetta">
                  Data
                </span>
                <input
                  type="date"
                  value={seduta.data}
                  onChange={(e) => modifica({ data: e.target.value })}
                  className="mt-1 w-full rounded-2xl border border-border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </label>

              <label className="block">
                <span className="etichetta">
                  Categoria
                </span>
                <select
                  value={seduta.categoria ?? ""}
                  onChange={(e) =>
                    modifica({
                      categoria: (e.target.value || null) as Categoria | null,
                    })
                  }
                  className="mt-1 w-full rounded-2xl border border-border px-3 py-2 text-sm outline-none focus:border-primary"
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

            <div className="sm:col-span-2">
              <span className="etichetta">Durata prevista</span>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                {[60, 75, 90, 105, 120].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => cambiaDurataObiettivo(m)}
                    aria-pressed={previsti === m}
                    className={`cifre rounded-xl border px-3 py-1.5 text-[14px] transition ${
                      previsti === m
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground hover:border-primary"
                    }`}
                  >
                    {m}′
                  </button>
                ))}
                <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
                  <span>altro</span>
                  <input
                    type="number"
                    min={20}
                    max={180}
                    step={5}
                    value={previsti}
                    onChange={(e) => cambiaDurataObiettivo(Number(e.target.value))}
                    aria-label="Durata prevista della seduta in minuti"
                    className="cifre w-20 rounded-xl border border-border px-2 py-1.5 text-[14px] text-foreground outline-none focus:border-primary"
                  />
                  <span>minuti</span>
                </label>
              </div>
            </div>

            <label className="block sm:col-span-2">
              <span className="etichetta">
                Obiettivi della seduta
              </span>
              <input
                value={seduta.obiettivi}
                onChange={(e) => modifica({ obiettivi: e.target.value })}
                placeholder="es. dominio della palla, attenzione, collaborazione"
                className="mt-1 w-full rounded-2xl border border-border px-3 py-2 text-sm outline-none focus:border-primary"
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
                  className={`rounded-[var(--radius)] border ${s.bordo} ${s.colore} p-3`}
                >
                  <div className="mb-2 flex items-baseline gap-2 px-1">
                    <span
                      className={`cifre grid h-6 w-6 shrink-0 place-items-center rounded-full bg-card text-[13px] ${s.testo}`}
                    >
                      {s.n}
                    </span>
                    <h2 className={`titolo text-[17px] font-semibold tracking-wide uppercase ${s.testo}`}>{s.label}</h2>
                    <span className={`cifre ml-auto text-[14px] ${s.testo}`}>
                      {minuti > 0 ? `${minuti}′` : `~${s.minutiTipo}′`}
                    </span>
                  </div>

                  {voci.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-white/80 bg-card/50 px-3 py-4 text-center text-[13px] text-muted-foreground">
                      {s.accetta.length === 0 ? (
                        "Fase libera: la partita finale non ha bisogno di schede."
                      ) : (
                        <>
                          Fase vuota —{" "}
                          <Link
                            href="/"
                            className="font-semibold text-foreground underline"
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
            <div className="mt-5 rounded-[var(--radius)] border border-border bg-card p-4">
              <h2 className="etichetta">
                Materiale da portare in campo
              </h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {materialiTotali.map((m) => (
                  <span
                    key={m}
                    className="rounded-full bg-muted px-3 py-1 text-[13px] font-medium text-foreground"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          )}

          <label className="mt-5 block">
            <span className="etichetta">
              Osservazioni
            </span>
            <textarea
              value={seduta.note}
              onChange={(e) => modifica({ note: e.target.value })}
              rows={3}
              placeholder="Note da ricordare durante l'allenamento…"
              className="mt-1 w-full rounded-2xl border border-border bg-card px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="mt-5 flex justify-end">
            <Link
              href="/allenamento/stampa"
              className="rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Stampa / salva come PDF
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
