import type { FaseId, SlotId } from "./tipi";

/**
 * Le 5 fasi della seduta secondo la metodologia CSI.
 * `accetta` dice quali tipi di esercizio del catalogo possono finire nello slot:
 * gli esercizi di preparazione motoria valgono sia per il riscaldamento sia
 * per l'analitica, quindi compaiono in due slot.
 */
export const SLOT: {
  id: SlotId;
  n: number;
  label: string;
  breve: string;
  accetta: FaseId[];
  minutiTipo: number;
  colore: string;
  pieno: string;
  bordo: string;
  testo: string;
}[] = [
  {
    id: "gioco_iniziale",
    n: 1,
    label: "Gioco iniziale / riscaldamento",
    breve: "Riscaldamento",
    accetta: ["gioco_iniziale", "motoria"],
    minutiTipo: 15,
    colore: "tinta-fase-1",
    pieno: "bg-fase1",
    bordo: "border-fase1/30",
    testo: "text-fase1-testo",
  },
  {
    id: "situazione_analitica",
    n: 2,
    label: "Esercitazione analitica",
    breve: "Analitica",
    accetta: ["situazione_analitica", "motoria"],
    minutiTipo: 20,
    colore: "tinta-fase-2",
    pieno: "bg-fase2",
    bordo: "border-fase2/30",
    testo: "text-fase2-testo",
  },
  {
    id: "situazione_di_gioco",
    n: 3,
    label: "Situazione di gioco",
    breve: "Situazione",
    accetta: ["situazione_di_gioco"],
    minutiTipo: 20,
    colore: "tinta-fase-3",
    pieno: "bg-fase3",
    bordo: "border-fase3/30",
    testo: "text-fase3-testo",
  },
  {
    id: "partita_a_tema",
    n: 4,
    label: "Gioco / partita a tema",
    breve: "Partita a tema",
    accetta: ["partita_a_tema"],
    minutiTipo: 25,
    colore: "tinta-fase-4",
    pieno: "bg-fase4",
    bordo: "border-fase4/30",
    testo: "text-fase4-testo",
  },
  {
    id: "partita_libera",
    n: 5,
    label: "Partita libera / ritorno alla quiete",
    breve: "Partita libera",
    // le dispense non catalogano esercizi per la 5a fase: resta uno slot libero
    accetta: [],
    minutiTipo: 10,
    colore: "tinta-fase-5",
    pieno: "bg-fase5",
    bordo: "border-fase5/30",
    testo: "text-fase5-testo",
  },
];

export const slotDi = (id: SlotId) => SLOT.find((s) => s.id === id)!;

/** in quale slot va, di default, un esercizio del catalogo */
export function slotPredefinito(fase: FaseId): SlotId {
  const trovato = SLOT.find((s) => s.accetta[0] === fase);
  if (trovato) return trovato.id;
  const primo = SLOT.find((s) => s.accetta.includes(fase));
  return primo ? primo.id : "situazione_analitica";
}

export const DURATA_SEDUTA = 90;

export const ETICHETTA_CATEGORIA: Record<string, string> = {
  "6-8": "6-8 anni",
  "9-12": "9-12 anni",
  "13+": "13 anni e oltre",
};

export const ETICHETTA_OBIETTIVO: Record<string, string> = {
  tecnica: "Tecnica",
  tattica_individuale: "Tattica individuale",
  tattica_squadra: "Tattica di squadra",
  coordinazione: "Coordinazione",
  condizionale: "Capacità condizionali",
  socio_relazionale: "Socio-relazionale",
};
