"use client";

import { useMemo, useState } from "react";
import {
  contaFiltriAttivi,
  filtra,
  FILTRI_VUOTI,
  indiceRicerca,
  type EsercizioLista,
  type Filtri,
} from "@/lib/dati";
import { ETICHETTA_CATEGORIA, ETICHETTA_OBIETTIVO, SLOT } from "@/lib/fasi";
import type { Categoria, Materiale } from "@/lib/tipi";
import { SchedaEsercizio } from "./scheda-esercizio";

const MATERIALI: Materiale[] = [
  "palloni",
  "conetti",
  "cinesini",
  "casacche",
  "porte",
  "cerchi",
  "ostacoli",
  "paletti",
];

function Gruppo({
  titolo,
  children,
}: {
  titolo: string;
  children: React.ReactNode;
}) {
  return (
    <div className="break-inside-avoid border-t border-border pt-4 pb-4 first:border-t-0 first:pt-0">
      <h3 className="etichetta mb-2">{titolo}</h3>
      {children}
    </div>
  );
}

/** riga di filtro: un rettangolo con la barretta a sinistra, non una pillola */
function Voce({
  attiva,
  onClick,
  colore,
  children,
}: {
  attiva: boolean;
  onClick: () => void;
  colore?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={attiva}
      className={`flex w-full items-center gap-2 py-1.5 text-left text-[14px] transition ${
        attiva ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      <span
        className={`h-3.5 w-[3px] shrink-0 rounded-full ${
          colore ?? "bg-primary"
        } ${attiva ? "opacity-100" : "opacity-25"}`}
      />
      {children}
    </button>
  );
}

export function Catalogo({ esercizi }: { esercizi: EsercizioLista[] }) {
  const [f, setF] = useState<Filtri>(FILTRI_VUOTI);
  const [apertoMobile, setApertoMobile] = useState(false);

  // normalizzare 100 testi a ogni battuta sarebbe uno spreco: si fa una volta
  const indici = useMemo(
    () => new Map(esercizi.map((e) => [e.id, indiceRicerca(e)])),
    [esercizi],
  );
  const risultati = useMemo(
    () => filtra(esercizi, f, indici),
    [esercizi, f, indici],
  );
  const attivi = contaFiltriAttivi(f);
  const set = (patch: Partial<Filtri>) => setF((v) => ({ ...v, ...patch }));

  const pannello = (
    <>
      <Gruppo titolo="Fase della seduta">
        {SLOT.filter((s) => s.accetta.length > 0).map((s) => (
          <Voce
            key={s.id}
            attiva={f.slot === s.id}
            colore={s.pieno}
            onClick={() => set({ slot: f.slot === s.id ? null : s.id })}
          >
            <span className="cifre mr-0.5 text-muted-foreground">{s.n}</span>
            {s.label}
          </Voce>
        ))}
      </Gruppo>

      <Gruppo titolo="Categoria">
        <div className="flex overflow-hidden rounded-xl border border-border">
          {(Object.keys(ETICHETTA_CATEGORIA) as Categoria[]).map((c, i) => (
            <button
              key={c}
              type="button"
              aria-pressed={f.categoria === c}
              onClick={() => set({ categoria: f.categoria === c ? null : c })}
              className={`flex-1 py-1.5 text-[13px] transition ${
                i > 0 ? "border-l border-border" : ""
              } ${
                f.categoria === c
                  ? "bg-primary font-semibold text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              {c === "13+" ? "13+" : c}
            </button>
          ))}
        </div>
      </Gruppo>

      <Gruppo titolo="Ragazzi presenti">
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={4}
            max={24}
            value={f.giocatori ?? 24}
            onChange={(e) => set({ giocatori: Number(e.target.value) })}
            className="h-1 flex-1 accent-primary"
            aria-label="Numero di giocatori disponibili"
          />
          <span className="cifre w-9 shrink-0 text-right text-[15px]">
            {f.giocatori === null ? "—" : f.giocatori}
          </span>
        </div>
        {f.giocatori !== null && (
          <button
            type="button"
            onClick={() => set({ giocatori: null })}
            className="mt-1 text-[12px] text-muted-foreground underline hover:text-foreground"
          >
            togli il filtro
          </button>
        )}
      </Gruppo>

      <Gruppo titolo="Obiettivo">
        {Object.entries(ETICHETTA_OBIETTIVO).map(([k, label]) => (
          <Voce
            key={k}
            attiva={f.obiettivo === k}
            onClick={() => set({ obiettivo: f.obiettivo === k ? null : k })}
          >
            {label}
          </Voce>
        ))}
      </Gruppo>

      <Gruppo titolo="Materiale che ho">
        <div className="grid grid-cols-2 gap-x-3">
          {MATERIALI.map((m) => (
            <label
              key={m}
              className="flex cursor-pointer items-center gap-2 py-1 text-[13.5px] text-muted-foreground hover:text-foreground"
            >
              <input
                type="checkbox"
                checked={f.materiali.includes(m)}
                onChange={() =>
                  set({
                    materiali: f.materiali.includes(m)
                      ? f.materiali.filter((x) => x !== m)
                      : [...f.materiali, m],
                  })
                }
                className="accent-primary"
              />
              {m}
            </label>
          ))}
        </div>
        <p className="mt-2 text-[12px] leading-snug text-muted-foreground/80">
          Restano solo gli esercizi che non chiedono altro materiale.
        </p>
      </Gruppo>
    </>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <h1 className="titolo text-[38px] leading-none font-bold tracking-tight">
            Esercizi
          </h1>
          <p className="mt-1.5 text-[14px] text-muted-foreground">
            <span className="cifre text-foreground">{risultati.length}</span> di{" "}
            {esercizi.length} schede
            {attivi > 0 && " con i filtri attivi"}
          </p>
        </div>

        <div className="flex gap-2">
          <input
            type="search"
            value={f.cerca}
            onChange={(e) => set({ cerca: e.target.value })}
            placeholder="Cerca: 1vs1, possesso, guida…"
            className="w-full rounded-xl border border-border bg-card px-3 py-2 text-[14px] outline-none placeholder:text-muted-foreground/60 focus:border-primary sm:w-64"
          />
          <button
            type="button"
            onClick={() => setApertoMobile((v) => !v)}
            aria-expanded={apertoMobile}
            aria-controls="pannello-filtri"
            className={`titolo shrink-0 rounded-xl border px-3 py-2 text-[14px] font-semibold tracking-wide uppercase transition lg:hidden ${
              apertoMobile
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card"
            }`}
          >
            Filtri{attivi > 0 && ` · ${attivi}`}
          </button>
        </div>
      </div>

      {apertoMobile && (
        <div
          id="pannello-filtri"
          className="mb-6 rounded-[var(--radius)] border border-border bg-card p-4 lg:hidden"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="etichetta">Filtri</span>
            {attivi > 0 && (
              <button
                type="button"
                onClick={() => setF(FILTRI_VUOTI)}
                className="etichetta underline hover:text-foreground"
              >
                Azzera
              </button>
            )}
          </div>
          <div className="sm:columns-2 sm:gap-x-8">{pannello}</div>
          <button
            type="button"
            onClick={() => setApertoMobile(false)}
            className="mt-4 w-full rounded-xl bg-primary py-2.5 text-[14px] font-semibold text-primary-foreground"
          >
            Mostra {risultati.length}{" "}
            {risultati.length === 1 ? "esercizio" : "esercizi"}
          </button>
        </div>
      )}

      <div className="flex gap-8">
        <aside className="hidden shrink-0 lg:block lg:w-56">
          <div className="lg:sticky lg:top-24">
            {attivi > 0 && (
              <button
                type="button"
                onClick={() => setF(FILTRI_VUOTI)}
                className="etichetta mb-3 underline hover:text-foreground"
              >
                Azzera i filtri
              </button>
            )}
            {pannello}
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {risultati.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
              <p className="titolo text-[20px] font-semibold">
                Nessun esercizio con questi filtri
              </p>
              <button
                type="button"
                onClick={() => setF(FILTRI_VUOTI)}
                className="mt-3 rounded-xl bg-foreground px-4 py-2 text-[14px] font-semibold text-primary-foreground"
              >
                Azzera i filtri
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {risultati.map((e, i) => (
                <SchedaEsercizio key={e.id} e={e} indice={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
