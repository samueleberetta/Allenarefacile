/**
 * Schema di un esercizio descritto come dati, non come immagine.
 *
 * Un generatore di immagini produce disegni plausibili, non corretti: qui
 * servono esattamente quei conetti in quel punto e una freccia che va
 * davvero da A a B. Descrivendo lo schema come dati il disegno e' sempre
 * fedele al testo, tutti gli esercizi hanno lo stesso stile, i file pesano
 * niente e restano nitidi a qualsiasi ingrandimento.
 *
 * E' anche la struttura che servira' all'editor del campo: l'editor non fara'
 * altro che produrre questo stesso oggetto.
 *
 * Coordinate in un sistema 0-100 (larghezza) x 0-66 (altezza), cioe' le
 * proporzioni di un campo. L'origine e' in alto a sinistra.
 */

export type Punto = [number, number];

export type Segno =
  | { tipo: "cono"; a: Punto }
  | { tipo: "cinesino"; a: Punto }
  | { tipo: "paletto"; a: Punto }
  | { tipo: "pallone"; a: Punto }
  | { tipo: "cerchio"; a: Punto }
  /** giocatore: `squadra` decide il colore, `nome` la sigla dentro il dischetto */
  | {
      tipo: "giocatore";
      a: Punto;
      squadra?: "a" | "b" | "c" | "d" | "portiere";
      nome?: string;
      conPalla?: boolean;
    }
  /** porta piccola o regolare, orientata secondo il lato */
  | { tipo: "porta"; a: Punto; lato?: "nord" | "sud" | "ovest" | "est"; largh?: number }
  /** area delimitata: la "casa", la zona meta, il quadrato di gioco */
  | {
      tipo: "zona";
      a: Punto;
      largh: number;
      alt: number;
      etichetta?: string;
      piena?: boolean;
    }
  /** testo libero, per numerare le stazioni */
  | { tipo: "nota"; a: Punto; testo: string };

/**
 * Convenzioni grafiche del calcio:
 * - passaggio: linea continua
 * - conduzione (guida della palla): linea ondulata
 * - corsa senza palla: linea tratteggiata
 * - tiro: linea doppia
 */
export type Tratto = {
  tipo: "passaggio" | "conduzione" | "corsa" | "tiro";
  da: Punto;
  a: Punto;
  /** curvatura: 0 dritta, positiva curva in senso orario */
  curva?: number;
  etichetta?: string;
};

export type SpecCampo = {
  /** proporzione del riquadro disegnato, in unita' del sistema 0-100 x 0-66 */
  larghezza?: number;
  altezza?: number;
  /** disegna le linee del campo sotto agli elementi */
  linee?: "nessuna" | "meta" | "intero";
  segni: Segno[];
  tratti?: Tratto[];
  /** una riga sotto al disegno, es. "campo 30x20 m" */
  didascalia?: string;
};
