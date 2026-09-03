import type { SpecCampo } from "@/lib/campo";

/**
 * Schemi ridisegnati, uno per esercizio, indicizzati per id.
 *
 * Stanno qui e non in `esercizi.json` perche' quel file lo riscrive lo script
 * di estrazione: gli schemi si perderebbero a ogni rigenerazione.
 *
 * Dove manca lo schema, la scheda continua a mostrare la slide originale.
 */
export const CAMPI: Record<string, SpecCampo> = {
  // Orientamento — i quattro lati del campo hanno un nome (punti cardinali o
  // colori); al richiamo dell'allenatore si esce di corsa da quel lato.
  d1p011: {
    didascalia: "Ogni lato ha un nome: al richiamo si esce di corsa da quel lato",
    segni: [
      { tipo: "zona", a: [22, 12], largh: 56, alt: 42 },
      { tipo: "cono", a: [22, 12] },
      { tipo: "cono", a: [78, 12] },
      { tipo: "cono", a: [22, 54] },
      { tipo: "cono", a: [78, 54] },

      { tipo: "nota", a: [50, 7], testo: "NORD" },
      { tipo: "nota", a: [50, 62], testo: "SUD" },
      { tipo: "nota", a: [11, 34], testo: "OVEST" },
      { tipo: "nota", a: [89, 34], testo: "EST" },

      { tipo: "giocatore", a: [38, 26], squadra: "a" },
      { tipo: "giocatore", a: [52, 22], squadra: "a" },
      { tipo: "giocatore", a: [62, 32], squadra: "a" },
      { tipo: "giocatore", a: [42, 40], squadra: "a" },
      { tipo: "giocatore", a: [58, 44], squadra: "a" },
    ],
    tratti: [
      { tipo: "corsa", da: [38, 22], a: [34, 9] },
      { tipo: "corsa", da: [52, 18], a: [50, 9] },
      { tipo: "corsa", da: [62, 28], a: [66, 9] },
    ],
  },

  // I 5 principi difensivi — lo scaglionamento: chi affronta il portatore e i
  // compagni disposti su piu' linee a coprire gli spazi alle sue spalle.
  d2p059: {
    didascalia: "Scaglionamento: uno affronta il portatore, gli altri coprono su piu' linee",
    linee: "meta",
    segni: [
      { tipo: "porta", a: [2, 33], lato: "ovest", largh: 18 },
      { tipo: "giocatore", a: [8, 33], squadra: "portiere", nome: "P" },

      { tipo: "giocatore", a: [72, 33], squadra: "a", nome: "A", conPalla: true },
      { tipo: "giocatore", a: [84, 18], squadra: "a", nome: "2" },
      { tipo: "giocatore", a: [84, 48], squadra: "a", nome: "3" },

      { tipo: "giocatore", a: [56, 33], squadra: "b", nome: "1" },
      { tipo: "giocatore", a: [40, 22], squadra: "b", nome: "2" },
      { tipo: "giocatore", a: [40, 46], squadra: "b", nome: "3" },

      { tipo: "nota", a: [56, 60], testo: "affronta" },
      { tipo: "nota", a: [36, 60], testo: "coprono" },
    ],
    tratti: [
      { tipo: "corsa", da: [60, 33], a: [67, 33] },
      { tipo: "corsa", da: [44, 24], a: [50, 29] },
      { tipo: "corsa", da: [44, 44], a: [50, 38] },
    ],
  },

  // Il Forziere — 4 gruppi ai vertici, i palloni al centro, si va a prenderli
  // uno alla volta e si riportano nella propria casa.
  d1p041: {
    didascalia: "Rettangolo con quattro case ai vertici e il forziere al centro",
    segni: [
      { tipo: "zona", a: [3, 4], largh: 18, alt: 12, etichetta: "casa" },
      { tipo: "zona", a: [79, 4], largh: 18, alt: 12, etichetta: "casa" },
      { tipo: "zona", a: [3, 51], largh: 18, alt: 12, etichetta: "casa" },
      { tipo: "zona", a: [79, 51], largh: 18, alt: 12, etichetta: "casa" },

      { tipo: "cono", a: [3, 15] },
      { tipo: "cono", a: [21, 15] },
      { tipo: "cono", a: [79, 15] },
      { tipo: "cono", a: [97, 15] },
      { tipo: "cono", a: [3, 51] },
      { tipo: "cono", a: [21, 51] },
      { tipo: "cono", a: [79, 51] },
      { tipo: "cono", a: [97, 51] },

      { tipo: "zona", a: [40, 24], largh: 20, alt: 20, etichetta: "forziere", piena: true },
      { tipo: "pallone", a: [45, 29] },
      { tipo: "pallone", a: [51, 28] },
      { tipo: "pallone", a: [48, 34] },
      { tipo: "pallone", a: [54, 36] },
      { tipo: "pallone", a: [43, 38] },

      { tipo: "giocatore", a: [12, 9], squadra: "a", nome: "1" },
      { tipo: "giocatore", a: [88, 9], squadra: "b", nome: "1" },
      { tipo: "giocatore", a: [12, 57], squadra: "c", nome: "1" },
      { tipo: "giocatore", a: [88, 57], squadra: "d", nome: "1" },
    ],
    tratti: [
      { tipo: "corsa", da: [15, 12], a: [39, 26] },
      { tipo: "conduzione", da: [41, 31], a: [16, 14] },
    ],
  },

  // Guida a difficolta' crescenti — un pallone a testa dentro lo spazio,
  // il mister cambia consegna ogni 30 secondi.
  d1p045: {
    didascalia: "Uno spazio delimitato, un pallone per ragazzo",
    segni: [
      { tipo: "zona", a: [8, 6], largh: 84, alt: 54 },
      { tipo: "cono", a: [8, 6] },
      { tipo: "cono", a: [92, 6] },
      { tipo: "cono", a: [8, 60] },
      { tipo: "cono", a: [92, 60] },

      { tipo: "giocatore", a: [22, 18], squadra: "a", conPalla: true },
      { tipo: "giocatore", a: [52, 14], squadra: "a", conPalla: true },
      { tipo: "giocatore", a: [76, 24], squadra: "a", conPalla: true },
      { tipo: "giocatore", a: [30, 44], squadra: "a", conPalla: true },
      { tipo: "giocatore", a: [60, 48], squadra: "a", conPalla: true },
      { tipo: "giocatore", a: [82, 46], squadra: "a", conPalla: true },
    ],
    tratti: [
      { tipo: "conduzione", da: [26, 21], a: [44, 33] },
      { tipo: "conduzione", da: [56, 17], a: [40, 26] },
      { tipo: "conduzione", da: [72, 27], a: [64, 40] },
      { tipo: "conduzione", da: [34, 47], a: [50, 40] },
    ],
  },

  // 1vs1 dalla parte dell'attaccante — l'attaccante punta il difensore e
  // cerca una delle due porticine alle sue spalle.
  d2p014: {
    didascalia: "1 contro 1 con due mete da attaccare",
    linee: "nessuna",
    segni: [
      { tipo: "zona", a: [6, 8], largh: 84, alt: 50 },
      { tipo: "porta", a: [90, 20], lato: "est", largh: 12 },
      { tipo: "porta", a: [90, 46], lato: "est", largh: 12 },

      { tipo: "giocatore", a: [24, 33], squadra: "a", nome: "A", conPalla: true },
      { tipo: "giocatore", a: [56, 33], squadra: "b", nome: "D" },

      { tipo: "cono", a: [6, 8] },
      { tipo: "cono", a: [6, 58] },
      { tipo: "cono", a: [90, 8] },
      { tipo: "cono", a: [90, 58] },
      { tipo: "nota", a: [24, 62], testo: "attaccante" },
      { tipo: "nota", a: [56, 62], testo: "difensore" },
    ],
    tratti: [
      { tipo: "conduzione", da: [28, 31], a: [50, 20], curva: -4 },
      { tipo: "corsa", da: [58, 36], a: [68, 44] },
    ],
  },
};
