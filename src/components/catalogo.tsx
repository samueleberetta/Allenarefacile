"use client";

import { useMemo, useState } from "react";
import {
  contaFiltriAttivi,
  filtra,
  FILTRI_VUOTI,
  type EsercizioLista,
  type Filtri,
} from "@/lib/dati";
import { ETICHETTA_CATEGORIA, ETICHETTA_OBIETTIVO, SLOT } from "@/lib/fasi";
import type { Categoria, Materiale } from "@/lib/tipi";
import { CardEsercizio } from "./card-esercizio";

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
    <div className="border-t border-stone-200 py-4 first:border-t-0 first:pt-0">
      <h3 className="mb-2 text-[11px] font-bold tracking-wider text-stone-400 uppercase">
        {titolo}
      </h3>
      {children}
    </div>
  );
}

function Pillola({
  attiva,
  onClick,
  children,
}: {
  attiva: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={attiva}
      className={`rounded-lg border px-2.5 py-1.5 text-left text-[13px] font-medium transition ${
        attiva
          ? "border-campo-600 bg-campo-50 text-campo-800"
          : "border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:bg-stone-50"
      }`}
    >
      {children}
    </button>
  );
}

export function Catalogo({ esercizi }: { esercizi: EsercizioLista[] }) {
  const [f, setF] = useState<Filtri>(FILTRI_VUOTI);
  const [apertoMobile, setApertoMobile] = useState(false);

  const risultati = useMemo(() => filtra(esercizi, f), [esercizi, f]);
  const attivi = contaFiltriAttivi(f);

  const set = (patch: Partial<Filtri>) => setF((v) => ({ ...v, ...patch }));

  const pannello = (
    <div className="space-y-0">
      <Gruppo titolo="Fase della seduta">
        <div className="grid gap-1.5">
          {SLOT.filter((s) => s.accetta.length > 0).map((s) => (
            <Pillola
              key={s.id}
              attiva={f.slot === s.id}
              onClick={() => set({ slot: f.slot === s.id ? null : s.id })}
            >
              <span className="mr-1.5 text-stone-400">{s.n}</span>
              {s.label}
            </Pillola>
          ))}
        </div>
      </Gruppo>

      <Gruppo titolo="Categoria">
        <div className="grid grid-cols-3 gap-1.5">
          {(Object.keys(ETICHETTA_CATEGORIA) as Categoria[]).map((c) => (
            <Pillola
              key={c}
              attiva={f.categoria === c}
              onClick={() => set({ categoria: f.categoria === c ? null : c })}
            >
              {c === "13+" ? "13+" : `${c} anni`}
            </Pillola>
          ))}
        </div>
      </Gruppo>

      <Gruppo titolo="Quanti ragazzi ho stasera">
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={4}
            max={24}
            step={1}
            value={f.giocatori ?? 24}
            onChange={(e) => set({ giocatori: Number(e.target.value) })}
            className="h-1.5 flex-1 accent-campo-600"
            aria-label="Numero di giocatori disponibili"
          />
          <span className="w-16 shrink-0 text-right text-[13px] font-semibold text-stone-700">
            {f.giocatori === null ? "tutti" : `${f.giocatori}`}
          </span>
        </div>
        {f.giocatori !== null && (
          <button
            type="button"
            onClick={() => set({ giocatori: null })}
            className="mt-1.5 text-[12px] text-stone-500 underline hover:text-stone-800"
          >
            togli il filtro
          </button>
        )}
      </Gruppo>

      <Gruppo titolo="Obiettivo">
        <div className="grid gap-1.5">
          {Object.entries(ETICHETTA_OBIETTIVO).map(([k, label]) => (
            <Pillola
              key={k}
              attiva={f.obiettivo === k}
              onClick={() => set({ obiettivo: f.obiettivo === k ? null : k })}
            >
              {label}
            </Pillola>
          ))}
        </div>
      </Gruppo>

      <Gruppo titolo="Materiale che ho">
        <div className="grid grid-cols-2 gap-1.5">
          {MATERIALI.map((m) => (
            <Pillola
              key={m}
              attiva={f.materiali.includes(m)}
              onClick={() =>
                set({
                  materiali: f.materiali.includes(m)
                    ? f.materiali.filter((x) => x !== m)
                    : [...f.materiali, m],
                })
              }
            >
              {m}
            </Pillola>
          ))}
        </div>
        <p className="mt-2 text-[12px] leading-snug text-stone-400">
          Selezionane uno o piu': restano solo gli esercizi che non chiedono
          altro materiale.
        </p>
      </Gruppo>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            Catalogo esercizi
          </h1>
          <p className="mt-0.5 text-sm text-stone-500">
            {risultati.length} di {esercizi.length} esercizi
            {attivi > 0 && " con i filtri attivi"}
          </p>
        </div>

        <div className="flex gap-2">
          <input
            type="search"
            value={f.cerca}
            onChange={(e) => set({ cerca: e.target.value })}
            placeholder="Cerca: 1vs1, possesso, guida…"
            className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none placeholder:text-stone-400 focus:border-campo-600 sm:w-64"
          />
          <button
            type="button"
            onClick={() => setApertoMobile((v) => !v)}
            className="shrink-0 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-700 lg:hidden"
          >
            Filtri{attivi > 0 && ` (${attivi})`}
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        <aside
          className={`${
            apertoMobile ? "block" : "hidden"
          } shrink-0 lg:block lg:w-60`}
        >
          <div className="rounded-xl border border-stone-200 bg-white p-4 lg:sticky lg:top-20">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-stone-900">
                Filtri
              </span>
              {attivi > 0 && (
                <button
                  type="button"
                  onClick={() => setF(FILTRI_VUOTI)}
                  className="text-[12px] font-medium text-campo-700 underline"
                >
                  azzera
                </button>
              )}
            </div>
            {pannello}
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {risultati.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center">
              <p className="font-medium text-stone-700">
                Nessun esercizio con questi filtri.
              </p>
              <button
                type="button"
                onClick={() => setF(FILTRI_VUOTI)}
                className="mt-3 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white"
              >
                Azzera i filtri
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {risultati.map((e) => (
                <CardEsercizio key={e.id} e={e} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
