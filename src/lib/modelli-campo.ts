import type { Punto, Segno, SpecCampo, Tratto } from "./campo";

/**
 * Schemi ricavati automaticamente dal testo dell'esercizio.
 *
 * Il catalogo e' molto ripetitivo: 43 esercizi su 101 sono duelli (27 dei
 * quali 1 contro 1) e otto geometrie ne coprono 95. Invece di disegnare a mano
 * 101 schemi si descrivono le otto forme una volta sola e si ricavano dal
 * testo i pochi parametri che cambiano: quanti attaccanti, quanti difensori,
 * se ci sono porte, quanti giocatori nello spazio.
 *
 * Sono volutamente ESSENZIALI: mostrano la geometria che il testo dichiara e
 * nient'altro. Meglio uno schema scarno e corretto di uno ricco e inventato.
 * Gli schemi disegnati a mano in `data/campi.ts` hanno sempre la precedenza.
 */

const L = 100;
const H = 66;

const senza = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** distribuisce n punti su una colonna verticale centrata */
function colonna(x: number, n: number, alto = 14, basso = 52): Punto[] {
  if (n === 1) return [[x, (alto + basso) / 2]];
  const passo = (basso - alto) / (n - 1);
  return Array.from({ length: n }, (_, i) => [x, alto + i * passo] as Punto);
}

/** distribuisce n punti dentro il rettangolo, senza sovrapporli */
function sparsi(n: number, x0 = 16, y0 = 14, x1 = 84, y1 = 52): Punto[] {
  const cols = Math.ceil(Math.sqrt(n * ((x1 - x0) / (y1 - y0))));
  const righe = Math.ceil(n / cols);
  const out: Punto[] = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const nc = Math.min(cols, n - r * cols);
    out.push([
      x0 + ((x1 - x0) * (c + 0.5)) / nc,
      y0 + ((y1 - y0) * (r + 0.5)) / righe,
    ]);
  }
  return out;
}

const bordo = (x0: number, y0: number, x1: number, y1: number): Segno[] => [
  { tipo: "cono", a: [x0, y0] },
  { tipo: "cono", a: [x1, y0] },
  { tipo: "cono", a: [x0, y1] },
  { tipo: "cono", a: [x1, y1] },
];

// --- le otto forme ---------------------------------------------------------

function duello(a: number, b: number, porte: boolean): SpecCampo {
  const attacco = colonna(28, a);
  const difesa = colonna(58, b);
  const segni: Segno[] = [
    { tipo: "zona", a: [8, 8], largh: 78, alt: 50 },
    ...bordo(8, 8, 86, 58),
    ...attacco.map(
      (p, i): Segno => ({
        tipo: "giocatore",
        a: p,
        squadra: "a",
        nome: a > 1 ? String(i + 1) : "A",
        conPalla: i === 0,
      }),
    ),
    ...difesa.map(
      (p, i): Segno => ({
        tipo: "giocatore",
        a: p,
        squadra: "b",
        nome: b > 1 ? String(i + 1) : "D",
      }),
    ),
  ];

  if (porte) {
    segni.push(
      { tipo: "porta", a: [86, 22], lato: "est", largh: 11 },
      { tipo: "porta", a: [86, 46], lato: "est", largh: 11 },
    );
  } else {
    segni.push({
      tipo: "zona",
      a: [78, 14],
      largh: 8,
      alt: 38,
      etichetta: "meta",
      piena: true,
    });
  }

  const tratti: Tratto[] = [
    { tipo: "conduzione", da: [32, attacco[0][1]], a: [72, porte ? 24 : 30], curva: -3 },
  ];
  if (b > 0) tratti.push({ tipo: "corsa", da: [58, difesa[0][1] + 4], a: [66, 44] });

  return {
    didascalia: `${a} contro ${b} in uno spazio delimitato`,
    segni,
    tratti,
  };
}

function possesso(a: number, b: number): SpecCampo {
  const perimetro: Punto[] = [
    [22, 14],
    [50, 10],
    [78, 14],
    [82, 40],
    [50, 56],
    [18, 40],
  ].slice(0, Math.max(3, a)) as Punto[];

  return {
    didascalia: `Possesso palla ${a} contro ${b}`,
    segni: [
      { tipo: "zona", a: [10, 6], largh: 80, alt: 54 },
      ...bordo(10, 6, 90, 60),
      ...perimetro.map(
        (p, i): Segno => ({
          tipo: "giocatore",
          a: p,
          squadra: "a",
          nome: String(i + 1),
          conPalla: i === 0,
        }),
      ),
      ...colonna(50, b, 28, 42).map(
        (p): Segno => ({ tipo: "giocatore", a: p, squadra: "b" }),
      ),
    ],
    tratti: [
      { tipo: "passaggio", da: [26, 15], a: [46, 11] },
      { tipo: "passaggio", da: [54, 11], a: [75, 15] },
      { tipo: "passaggio", da: [80, 18], a: [82, 36] },
    ],
  };
}

function meta(a: number, b: number): SpecCampo {
  return {
    didascalia: "Due squadre, si segna entrando in guida nella zona meta",
    segni: [
      { tipo: "zona", a: [6, 8], largh: 88, alt: 50 },
      { tipo: "zona", a: [6, 8], largh: 10, alt: 50, etichetta: "meta", piena: true },
      { tipo: "zona", a: [84, 8], largh: 10, alt: 50, etichetta: "meta", piena: true },
      ...colonna(38, a).map(
        (p, i): Segno => ({
          tipo: "giocatore",
          a: p,
          squadra: "a",
          nome: String(i + 1),
          conPalla: i === 0,
        }),
      ),
      ...colonna(62, b).map(
        (p, i): Segno => ({
          tipo: "giocatore",
          a: p,
          squadra: "b",
          nome: String(i + 1),
        }),
      ),
    ],
    tratti: [{ tipo: "conduzione", da: [42, 24], a: [80, 20] }],
  };
}

function tiroInPorta(): SpecCampo {
  return {
    didascalia: "Si conduce, si supera il riferimento e si conclude in porta",
    segni: [
      { tipo: "porta", a: [92, 33], lato: "est", largh: 18 },
      { tipo: "giocatore", a: [88, 33], squadra: "portiere", nome: "P" },
      { tipo: "cono", a: [52, 24] },
      { tipo: "cono", a: [52, 42] },
      ...colonna(16, 3, 20, 46).map(
        (p, i): Segno => ({
          tipo: "giocatore",
          a: p,
          squadra: "a",
          conPalla: true,
          nome: String(i + 1),
        }),
      ),
    ],
    tratti: [
      { tipo: "conduzione", da: [20, 24], a: [48, 28] },
      { tipo: "tiro", da: [56, 30], a: [84, 33] },
    ],
  };
}

function dueFile(): SpecCampo {
  return {
    didascalia: "Due file una di fronte all'altra: si passa e si va al posto",
    segni: [
      ...colonna(20, 3, 16, 50).map(
        (p, i): Segno => ({
          tipo: "giocatore",
          a: p,
          squadra: "a",
          nome: String(i + 1),
          conPalla: i === 0,
        }),
      ),
      ...colonna(76, 3, 16, 50).map(
        (p, i): Segno => ({
          tipo: "giocatore",
          a: p,
          squadra: "b",
          nome: String(i + 1),
        }),
      ),
      { tipo: "cinesino", a: [48, 16] },
      { tipo: "cinesino", a: [48, 50] },
    ],
    tratti: [
      { tipo: "passaggio", da: [24, 16], a: [72, 16] },
      { tipo: "corsa", da: [24, 20], a: [70, 46], curva: 6 },
    ],
  };
}

function circuito(): SpecCampo {
  const coni: Punto[] = [26, 38, 50, 62, 74].map((x, i) => [x, i % 2 ? 26 : 40]);
  return {
    didascalia: "Percorso a slalom, si torna in fila alla fine",
    segni: [
      ...coni.map((a): Segno => ({ tipo: "cono", a })),
      ...colonna(12, 3, 22, 44).map(
        (p, i): Segno => ({
          tipo: "giocatore",
          a: p,
          squadra: "a",
          conPalla: true,
          nome: String(i + 1),
        }),
      ),
      { tipo: "cinesino", a: [88, 33] },
    ],
    tratti: [{ tipo: "conduzione", da: [16, 24], a: [85, 33] }],
  };
}

function quadratoLibero(n: number): SpecCampo {
  const punti = sparsi(n);
  return {
    didascalia: "Spazio delimitato, un pallone a testa",
    segni: [
      { tipo: "zona", a: [8, 6], largh: 84, alt: 54 },
      ...bordo(8, 6, 92, 60),
      ...punti.map(
        (a): Segno => ({ tipo: "giocatore", a, squadra: "a", conPalla: true }),
      ),
    ],
    tratti: punti
      .slice(0, 3)
      .map((p, i): Tratto => ({
        tipo: "conduzione",
        da: [p[0] + 3, p[1] + 2],
        a: [p[0] + (i % 2 ? 14 : -12), p[1] + 12],
      })),
  };
}

function partita(a: number, b: number): SpecCampo {
  return {
    didascalia: `Partita a tema ${a} contro ${b}`,
    linee: "intero",
    segni: [
      { tipo: "porta", a: [2, 33], lato: "ovest", largh: 16 },
      { tipo: "porta", a: [98, 33], lato: "est", largh: 16 },
      ...colonna(30, Math.min(a, 5), 12, 54).map(
        (p, i): Segno => ({ tipo: "giocatore", a: p, squadra: "a", nome: String(i + 1), conPalla: i === 1 }),
      ),
      ...colonna(66, Math.min(b, 5), 12, 54).map(
        (p, i): Segno => ({ tipo: "giocatore", a: p, squadra: "b", nome: String(i + 1) }),
      ),
    ],
    tratti: [{ tipo: "passaggio", da: [34, 33], a: [58, 20], curva: 4 }],
  };
}

/** campo diviso in fasce: in ognuna cambia la consegna (numero di tocchi, ritmo) */
function settori(n = 4): SpecCampo {
  const largh = 84 / n;
  const segni: Segno[] = [{ tipo: "zona", a: [8, 8], largh: 84, alt: 50 }];
  for (let i = 0; i < n; i++) {
    segni.push({
      tipo: "zona",
      a: [8 + i * largh, 8],
      largh,
      alt: 50,
      etichetta: `${i + 1}`,
    });
    segni.push({ tipo: "cinesino", a: [8 + i * largh, 8] });
    segni.push({ tipo: "cinesino", a: [8 + i * largh, 58] });
  }
  segni.push({ tipo: "giocatore", a: [14, 33], squadra: "a", conPalla: true });
  return {
    didascalia: "Il campo diviso in settori: in ognuno cambia la consegna",
    segni,
    tratti: [{ tipo: "conduzione", da: [18, 33], a: [88, 33] }],
  };
}

/** quadrati delimitati dai conetti che fanno da rifugio: castelli, vascelli, isole */
function rifugi(n = 4): SpecCampo {
  const caselle: Punto[] = [
    [18, 14],
    [64, 12],
    [22, 42],
    [66, 40],
  ].slice(0, n) as Punto[];

  const segni: Segno[] = [
    { tipo: "zona", a: [6, 6], largh: 88, alt: 54 },
  ];
  for (const [x, y] of caselle) {
    segni.push({ tipo: "zona", a: [x, y], largh: 16, alt: 13 });
    segni.push({ tipo: "cono", a: [x, y] });
    segni.push({ tipo: "cono", a: [x + 16, y] });
    segni.push({ tipo: "cono", a: [x, y + 13] });
    segni.push({ tipo: "cono", a: [x + 16, y + 13] });
    segni.push({
      tipo: "giocatore",
      a: [x + 8, y + 6.5],
      squadra: "b",
    });
  }
  segni.push(
    { tipo: "giocatore", a: [44, 30], squadra: "a", conPalla: true },
    { tipo: "giocatore", a: [50, 52], squadra: "a", conPalla: true },
  );
  return {
    didascalia: "Quadrati delimitati dai conetti da conquistare o difendere",
    segni,
    tratti: [{ tipo: "conduzione", da: [46, 27], a: [30, 20] }],
  };
}

// --- scelta della forma ----------------------------------------------------

export function schemaPer(e: {
  titolo: string;
  svolgimento: string | null;
  varianti: string | null;
  materiali: string[];
  giocatori_min: number | null;
}): SpecCampo | null {
  const t = senza(
    `${e.titolo} ${e.svolgimento ?? ""} ${e.varianti ?? ""}`,
  );
  const porte = e.materiali.includes("porte");

  const duelli = [...t.matchAll(/(\d)\s*(?:vs|contro|c)\s*(\d)/g)].map(
    (m) => [Number(m[1]), Number(m[2])] as const,
  );
  if (/uno contro uno/.test(t)) duelli.push([1, 1]);
  if (/due contro uno/.test(t)) duelli.push([2, 1]);

  if (duelli.length) {
    // il piu' numeroso: e' quello che descrive la forma principale
    const [a, b] = duelli.reduce((x, y) => (x[0] + x[1] >= y[0] + y[1] ? x : y));
    if (a + b >= 8) return partita(a, b);
    return duello(Math.min(a, 5), Math.min(b, 5), porte);
  }

  if (/castell|vascell|rifugio|isole|casetta/.test(t)) return rifugi(4);
  if (/settor/.test(t)) return settori(4);
  if (/possesso palla|torello|mantenere il possesso|trasmettersi la palla/.test(t))
    return possesso(5, 2);
  if (/\bmeta\b|zona meta|guida in meta/.test(t)) return meta(3, 3);
  if (/\btiro\b|tirare|conclude|in porta\b|portier|porticin/.test(t))
    return tiroInPorta();
  if (/due file|in fila|a coppie|colonn|staffetta/.test(t)) return dueFile();
  if (/percorso|circuito|slalom|scaletta|stazioni/.test(t)) return circuito();
  if (/partita a tema|gioco a tema|due squadre|si gioca/.test(t)) return partita(4, 4);

  // ultimo criterio: se ognuno lavora con il proprio pallone dentro uno
  // spazio, la forma e' sempre quella. Se invece il testo non descrive niente
  // di spaziale (le slide di sola teoria) non si inventa nulla.
  if (
    /spazio delimitato|rettangolo|quadrato|area delimitata|campo di gioco|pallone a testa|palla al piede|ognuno con|ciascuno con|tutti i bambini|si dispongono|muover/.test(
      t,
    )
  ) {
    const n = Math.min(10, Math.max(4, e.giocatori_min ?? 6));
    return quadratoLibero(n);
  }

  return null;
}
