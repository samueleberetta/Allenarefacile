import grezzo from "@/data/esercizi.json";
import type { Categoria, Esercizio, Materiale } from "./tipi";
import { SLOT } from "./fasi";

/**
 * Unico punto di accesso ai dati.
 * Oggi il catalogo e' un JSON statico nel repo: lo modifico solo io, non cambia
 * a runtime, e cosi' il sito funziona senza database. Quando serviranno gli
 * allenamenti salvati per utente si sostituisce questo modulo con Supabase
 * senza toccare le pagine.
 */

const tutti = grezzo as unknown as Esercizio[];

/** le slide della dispensa 3 descrivono sedute intere, non singoli esercizi:
 *  restano fuori dal catalogo finche' non le sistemo a mano */
export const ESERCIZI = tutti.filter((e) => e.fase !== "seduta_esempio");
export const SEDUTE_ESEMPIO = tutti.filter((e) => e.fase === "seduta_esempio");

const perId = new Map(tutti.map((e) => [e.id, e]));
export const esercizioDi = (id: string) => perId.get(id);

const senzaAccenti = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** versione leggera mandata al browser: senza il testo integrale delle slide */
export type EsercizioLista = {
  id: string;
  titolo: string;
  numero: string | null;
  fase: Esercizio["fase"];
  fase_label: string;
  sommario: string;
  categorie: Categoria[];
  giocatori_min: number | null;
  giocatori_max: number | null;
  durata_min: number;
  materiali: Materiale[];
  obiettivi: string[];
  schema: string;
  indice: string;
};

export function perLista(e: Esercizio): EsercizioLista {
  const testo = (e.svolgimento ?? e.obiettivo ?? "").replace(/\s+/g, " ").trim();
  return {
    id: e.id,
    titolo: e.titolo,
    numero: e.numero,
    fase: e.fase,
    fase_label: e.fase_label,
    sommario: testo.length > 190 ? testo.slice(0, 190).trimEnd() + "…" : testo,
    categorie: e.categorie,
    giocatori_min: e.giocatori_min,
    giocatori_max: e.giocatori_max,
    durata_min: e.durata_min,
    materiali: e.materiali,
    obiettivi: e.obiettivi,
    schema: e.schema,
    indice: senzaAccenti(
      `${e.titolo} ${e.obiettivo ?? ""} ${e.svolgimento ?? ""} ${e.varianti ?? ""}`,
    ),
  };
}

export const CATALOGO: EsercizioLista[] = tutti
  .filter((e) => e.fase !== "seduta_esempio")
  .map(perLista);

export type Filtri = {
  slot: string | null;
  categoria: Categoria | null;
  giocatori: number | null;
  materiali: Materiale[];
  obiettivo: string | null;
  cerca: string;
};

export const FILTRI_VUOTI: Filtri = {
  slot: null,
  categoria: null,
  giocatori: null,
  materiali: [],
  obiettivo: null,
  cerca: "",
};

export function filtra(esercizi: EsercizioLista[], f: Filtri): EsercizioLista[] {
  return esercizi.filter((e) => {
    if (f.slot) {
      const slot = SLOT.find((s) => s.id === f.slot);
      if (!slot || !slot.accetta.includes(e.fase)) return false;
    }
    if (f.categoria && !e.categorie.includes(f.categoria)) return false;

    // un esercizio senza organico indicato vale per qualsiasi numero di ragazzi
    if (f.giocatori !== null && e.giocatori_min !== null) {
      if (f.giocatori < e.giocatori_min) return false;
    }

    // "ho a disposizione solo questo": tengo cio' che non chiede altro materiale
    if (f.materiali.length && e.materiali.length) {
      if (!e.materiali.every((m) => f.materiali.includes(m))) return false;
    }

    if (f.obiettivo && !e.obiettivi.includes(f.obiettivo)) return false;

    if (f.cerca.trim()) {
      if (!e.indice.includes(senzaAccenti(f.cerca.trim()))) return false;
    }
    return true;
  });
}

export function contaFiltriAttivi(f: Filtri) {
  return (
    (f.slot ? 1 : 0) +
    (f.categoria ? 1 : 0) +
    (f.giocatori !== null ? 1 : 0) +
    (f.materiali.length ? 1 : 0) +
    (f.obiettivo ? 1 : 0) +
    (f.cerca.trim() ? 1 : 0)
  );
}
