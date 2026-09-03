export type FaseId =
  | "motoria"
  | "gioco_iniziale"
  | "situazione_analitica"
  | "situazione_di_gioco"
  | "partita_a_tema"
  | "seduta_esempio";

export type Categoria = "6-8" | "9-12" | "13+";

export type Materiale =
  | "conetti"
  | "cinesini"
  | "palloni"
  | "casacche"
  | "porte"
  | "ostacoli"
  | "cerchi"
  | "paletti";

export type Esercizio = {
  id: string;
  titolo: string;
  numero: string | null;
  fase: FaseId;
  fase_label: string;
  obiettivo: string | null;
  svolgimento: string | null;
  varianti: string | null;
  categorie: Categoria[];
  giocatori_min: number | null;
  giocatori_max: number | null;
  durata_min: number;
  materiali: Materiale[];
  obiettivi: string[];
  schema: string;
  fonte: string;
  testo_completo: string;
  /** campi dedotti dal testo e non certi, es. ["giocatori","durata"] */
  da_rivedere: string[];
};

/** una riga della seduta: un esercizio messo in una fase, con durata scelta */
export type VoceSeduta = {
  esercizioId: string;
  slot: SlotId;
  durata: number;
};

export type SlotId =
  | "gioco_iniziale"
  | "situazione_analitica"
  | "situazione_di_gioco"
  | "partita_a_tema"
  | "partita_libera";

export type Seduta = {
  titolo: string;
  categoria: Categoria | null;
  data: string;
  /** minuti a disposizione: 90 e' solo il valore di partenza */
  durataObiettivo: number;
  obiettivi: string;
  note: string;
  voci: VoceSeduta[];
};
