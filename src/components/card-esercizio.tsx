"use client";

import Image from "next/image";
import Link from "next/link";
import type { EsercizioLista } from "@/lib/dati";
import { SLOT, slotPredefinito } from "@/lib/fasi";
import { useSeduta } from "@/lib/seduta";

export function ChipFase({ fase }: { fase: EsercizioLista["fase"] }) {
  const slot = SLOT.find((s) => s.accetta.includes(fase)) ?? SLOT[1];
  const label = fase === "motoria" ? "Preparazione motoria" : slot.label;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${slot.colore} ${slot.testo}`}
    >
      {label}
    </span>
  );
}

export function CardEsercizio({ e }: { e: EsercizioLista }) {
  const { contiene, aggiungi, rimuovi } = useSeduta();
  const dentro = contiene(e.id);

  const organico =
    e.giocatori_min === null
      ? "organico libero"
      : `da ${e.giocatori_min} giocatori`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:border-stone-300 hover:shadow-sm">
      <Link
        href={`/esercizi/${e.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-stone-50"
      >
        <Image
          src={`/schemi/thumb/${e.id}.webp`}
          alt={`Schema dell'esercizio ${e.titolo}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
          className="object-cover object-top transition duration-200 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <ChipFase fase={e.fase} />

        <Link href={`/esercizi/${e.id}`} className="hover:underline">
          <h3 className="text-[15px] leading-snug font-semibold text-stone-900">
            {e.titolo}
          </h3>
        </Link>

        <p className="line-clamp-2 text-[13px] leading-relaxed text-stone-500">
          {e.sommario}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[12px] text-stone-500">
          <span className="font-medium text-stone-700">{e.durata_min}′</span>
          <span>{organico}</span>
        </div>

        {e.materiali.length > 0 && (
          <p className="truncate text-[12px] text-stone-400">
            {e.materiali.join(" · ")}
          </p>
        )}

        <button
          type="button"
          onClick={() =>
            dentro ? rimuovi(e.id) : aggiungi(e.id, slotPredefinito(e.fase))
          }
          aria-pressed={dentro}
          className={`mt-1 w-full rounded-lg px-3 py-2 text-sm font-semibold transition ${
            dentro
              ? "bg-campo-100 text-campo-800 hover:bg-red-50 hover:text-red-700"
              : "bg-stone-900 text-white hover:bg-campo-700"
          }`}
        >
          {dentro ? "✓ Nella seduta — togli" : "+ Aggiungi alla seduta"}
        </button>
      </div>
    </article>
  );
}
