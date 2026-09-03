"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Clock, Eye, Plus, Users } from "lucide-react";
import type { EsercizioLista } from "@/lib/dati";
import { ETICHETTA_CATEGORIA, SLOT, slotPredefinito } from "@/lib/fasi";
import { useSeduta } from "@/lib/seduta";
import type { FaseId } from "@/lib/tipi";
import { Campo, LegendaCampo } from "./campo";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

export const slotDellaFase = (fase: FaseId) =>
  SLOT.find((s) => s.accetta.includes(fase)) ?? SLOT[1];

export function EtichettaFase({ fase }: { fase: FaseId }) {
  const slot = slotDellaFase(fase);
  return (
    <span className={`etichetta ${slot.testo}`}>
      {fase === "motoria" ? "Preparazione motoria" : slot.label}
    </span>
  );
}

function Distintivo({
  children,
  variante = "pieno",
}: {
  children: React.ReactNode;
  variante?: "pieno" | "contorno";
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
        variante === "pieno"
          ? "bg-primary text-primary-foreground"
          : "border border-border text-muted-foreground"
      }`}
    >
      {children}
    </span>
  );
}

/** trasforma il testo estratto dalle slide in paragrafi ed elenchi leggibili */
function corpo(testo: string | null) {
  if (!testo) return null;
  return testo.split("\n").map((riga, i) => {
    const r = riga.trim();
    if (!r) return null;
    if (/^([-–—•·]|\d+[.)]|[a-z][.)])\s/.test(r)) {
      return (
        <li key={i} className="ml-4 list-disc text-[14px] text-muted-foreground">
          {r.replace(/^([-–—•·]|\d+[.)]|[a-z][.)])\s*/, "")}
        </li>
      );
    }
    return (
      <p key={i} className="text-[14px] leading-relaxed text-muted-foreground">
        {r}
      </p>
    );
  });
}

export function SchedaEsercizio({
  e,
  indice,
}: {
  e: EsercizioLista;
  indice: number;
}) {
  const { contiene, aggiungi, rimuovi } = useSeduta();
  const dentro = contiene(e.id);
  const slot = slotDellaFase(e.fase);
  const [aperto, setAperto] = useState(false);

  const scambia = () =>
    dentro ? rimuovi(e.id) : aggiungi(e.id, slotPredefinito(e.fase));

  const organico =
    e.giocatori_min === null ? "liberi" : `da ${e.giocatori_min}`;
  const organicoEsteso =
    e.giocatori_min === null
      ? "organico libero"
      : `da ${e.giocatori_min} giocatori`;

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        // il ritardo si ferma presto: con 100 schede una scala piena
        // farebbe comparire le ultime dopo diversi secondi
        transition={{ delay: Math.min(indice, 7) * 0.04, duration: 0.25 }}
        className="group flex flex-col overflow-hidden rounded-[var(--radius)] border border-border bg-card transition-all hover:border-primary/30 hover:shadow-lg"
      >
        <button
          type="button"
          onClick={() => setAperto(true)}
          className="relative block h-44 w-full overflow-hidden bg-muted text-left"
          aria-label={`Apri la scheda di ${e.titolo}`}
        >
          {e.campo ? (
            <span className="flex h-full w-full items-center justify-center p-2 transition-transform duration-300 group-hover:scale-[1.03]">
              <Campo spec={{ ...e.campo, didascalia: undefined }} adatta />
            </span>
          ) : (
            <Image
              src={`/schemi/thumb/${e.id}.webp`}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 360px"
              className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
            />
          )}
          <span
            aria-hidden
            className={`absolute inset-x-0 top-0 h-1 ${slot.pieno}`}
          />
          <span className="absolute top-3 left-3">
            <Distintivo>
              {e.fase === "motoria" ? "Preparazione motoria" : slot.breve}
            </Distintivo>
          </span>
        </button>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="titolo text-[18px] leading-snug font-semibold">
            {e.titolo}
          </h3>

          <p className="mt-1 line-clamp-2 text-[13.5px] leading-snug text-muted-foreground">
            {e.sommario}
          </p>

          <div className="mt-3 flex items-center gap-4 text-[12px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span className="cifre">{e.durata_min}′</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" />
              {organico}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap gap-1">
            {e.categorie.map((c) => (
              <Distintivo key={c} variante="contorno">
                {ETICHETTA_CATEGORIA[c]}
              </Distintivo>
            ))}
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setAperto(true)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-primary/25 py-2.5 text-[14px] font-semibold text-primary transition hover:bg-primary/5"
            >
              <Eye className="h-4 w-4" /> Scopri
            </button>
            <button
              type="button"
              onClick={scambia}
              aria-pressed={dentro}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[14px] font-semibold transition ${
                dentro
                  ? "bg-secondary text-secondary-foreground"
                  : "bg-primary text-primary-foreground hover:opacity-90"
              }`}
            >
              {dentro ? (
                <>
                  <Check className="h-4 w-4" /> Aggiunto
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Aggiungi
                </>
              )}
            </button>
          </div>
        </div>
      </motion.article>

      <Dialog open={aperto} onOpenChange={setAperto}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <div className="mb-1 flex flex-wrap items-center gap-2 pr-8">
            <Distintivo>
              {e.fase === "motoria" ? "Preparazione motoria" : slot.label}
            </Distintivo>
            <span className="text-[12px] text-muted-foreground">
              <span className="cifre">{e.durata_min}′</span> · {organicoEsteso}
            </span>
          </div>

          <DialogTitle className="titolo text-[24px] leading-tight font-bold">
            {e.titolo}
          </DialogTitle>

          <DialogDescription className="sr-only">
            Scheda dell&apos;esercizio {e.titolo}
          </DialogDescription>

          {e.campo ? (
            <div className="mt-3 rounded-xl border border-border bg-card p-3">
              <Campo spec={e.campo} />
              <div className="mt-2">
                <LegendaCampo />
              </div>
            </div>
          ) : (
            <div className="relative mt-3 h-56 overflow-hidden rounded-xl border border-border bg-muted sm:h-72">
              <Image
                src={`/schemi/${e.id}.webp`}
                alt={`Schema di ${e.titolo}`}
                fill
                sizes="(max-width: 640px) 100vw, 640px"
                className="object-contain"
              />
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-1">
            {e.categorie.map((c) => (
              <Distintivo key={c} variante="contorno">
                {ETICHETTA_CATEGORIA[c]}
              </Distintivo>
            ))}
            {e.materiali.map((m) => (
              <Distintivo key={m} variante="contorno">
                {m}
              </Distintivo>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            {e.sezioni.map((sez) => (
              <section key={sez.titolo}>
                <h4 className="etichetta mb-1">{sez.titolo}</h4>
                <div className="space-y-0.5">{corpo(sez.testo)}</div>
              </section>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <Link
              href={`/esercizi/${e.id}`}
              className="text-[13px] text-muted-foreground underline hover:text-foreground"
            >
              Apri la scheda intera
            </Link>
            <button
              type="button"
              onClick={() => {
                scambia();
                if (!dentro) setAperto(false);
              }}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-semibold transition ${
                dentro
                  ? "bg-secondary text-secondary-foreground"
                  : "bg-primary text-primary-foreground hover:opacity-90"
              }`}
            >
              {dentro ? (
                <>
                  <Check className="h-4 w-4" /> Aggiunto alla seduta
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Aggiungi alla seduta
                </>
              )}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
