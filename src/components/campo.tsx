import type { Punto, Segno, SpecCampo, Tratto } from "@/lib/campo";

/* colori del disegno: fissi, non legati al tema, perche' lo schema deve
   restare leggibile identico su schermo chiaro, scuro e sulla carta */
const ERBA = "#e8f1e8";
const ERBA_SCURA = "#dbe9db";
const LINEA = "#ffffff";
const BORDO = "#9db29d";
const INCHIOSTRO = "#1d2620";
/* fino a quattro gruppi distinguibili, piu' il portiere */
const SQUADRE: Record<string, string> = {
  a: "#1f6feb",
  b: "#e0483a",
  c: "#f2b01e",
  d: "#7a41c9",
  portiere: "#2e8b57",
};

const colore = (s?: string) => SQUADRE[s ?? "a"] ?? SQUADRE.a;

/** linea ondulata: e' il segno della conduzione palla */
function onda([x1, y1]: Punto, [x2, y2]: Punto) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lung = Math.hypot(dx, dy);
  const passi = Math.max(4, Math.round(lung / 2.6));
  const ux = dx / lung;
  const uy = dy / lung;
  // normale al segmento: e' lungo questa che si oscilla
  const nx = -uy;
  const ny = ux;
  let d = `M ${x1} ${y1}`;
  for (let i = 1; i <= passi; i++) {
    const t = i / passi;
    const px = x1 + dx * t;
    const py = y1 + dy * t;
    const ampiezza = i === passi ? 0 : (i % 2 ? 1 : -1) * 1.15;
    d += ` Q ${px - ux * (lung / passi) * 0.5 + nx * ampiezza} ${
      py - uy * (lung / passi) * 0.5 + ny * ampiezza
    } ${px} ${py}`;
  }
  return d;
}

function arco([x1, y1]: Punto, [x2, y2]: Punto, curva = 0) {
  if (!curva) return `M ${x1} ${y1} L ${x2} ${y2}`;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lung = Math.hypot(dx, dy) || 1;
  return `M ${x1} ${y1} Q ${mx + (-dy / lung) * curva} ${
    my + (dx / lung) * curva
  } ${x2} ${y2}`;
}

function DisegnaTratto({ t, i }: { t: Tratto; i: number }) {
  const comune = {
    fill: "none",
    stroke: INCHIOSTRO,
    strokeLinecap: "round" as const,
    markerEnd: "url(#punta)",
  };

  if (t.tipo === "conduzione") {
    return <path d={onda(t.da, t.a)} strokeWidth={0.85} {...comune} />;
  }
  if (t.tipo === "corsa") {
    return (
      <path
        d={arco(t.da, t.a, t.curva)}
        strokeWidth={0.85}
        strokeDasharray="2.4 1.8"
        {...comune}
      />
    );
  }
  if (t.tipo === "tiro") {
    return (
      <g key={i}>
        <path d={arco(t.da, t.a, t.curva)} strokeWidth={2.1} {...comune} stroke={INCHIOSTRO} />
        <path d={arco(t.da, t.a, t.curva)} strokeWidth={0.9} fill="none" stroke={ERBA} />
      </g>
    );
  }
  return <path d={arco(t.da, t.a, t.curva)} strokeWidth={0.85} {...comune} />;
}

function DisegnaSegno({ s }: { s: Segno }) {
  switch (s.tipo) {
    case "cono": {
      const [x, y] = s.a;
      return (
        <path
          d={`M ${x} ${y - 2.1} L ${x + 1.7} ${y + 1.3} L ${x - 1.7} ${y + 1.3} Z`}
          fill="#f07c1f"
          stroke={INCHIOSTRO}
          strokeWidth={0.25}
        />
      );
    }
    case "cinesino":
      return (
        <ellipse
          cx={s.a[0]}
          cy={s.a[1]}
          rx={1.7}
          ry={0.75}
          fill="#f7d33c"
          stroke={INCHIOSTRO}
          strokeWidth={0.25}
        />
      );
    case "paletto":
      return (
        <g>
          <line
            x1={s.a[0]}
            y1={s.a[1] - 3.2}
            x2={s.a[0]}
            y2={s.a[1]}
            stroke="#d0342c"
            strokeWidth={0.7}
          />
          <ellipse cx={s.a[0]} cy={s.a[1]} rx={1.1} ry={0.5} fill="#d0342c" />
        </g>
      );
    case "pallone":
      return (
        <g>
          <circle
            cx={s.a[0]}
            cy={s.a[1]}
            r={1.35}
            fill="#ffffff"
            stroke={INCHIOSTRO}
            strokeWidth={0.3}
          />
          <circle cx={s.a[0]} cy={s.a[1]} r={0.45} fill={INCHIOSTRO} />
        </g>
      );
    case "cerchio":
      return (
        <circle
          cx={s.a[0]}
          cy={s.a[1]}
          r={2.4}
          fill="none"
          stroke="#e0483a"
          strokeWidth={0.55}
        />
      );
    case "giocatore": {
      const c = colore(s.squadra);
      return (
        <g>
          <circle
            cx={s.a[0]}
            cy={s.a[1]}
            r={2.5}
            fill={c}
            stroke="#ffffff"
            strokeWidth={0.45}
          />
          {s.nome && (
            <text
              x={s.a[0]}
              y={s.a[1] + 0.95}
              textAnchor="middle"
              fontSize={2.7}
              fontWeight={700}
              fill="#ffffff"
            >
              {s.nome}
            </text>
          )}
          {s.conPalla && (
            <circle
              cx={s.a[0] + 3.1}
              cy={s.a[1] + 1.9}
              r={1.15}
              fill="#ffffff"
              stroke={INCHIOSTRO}
              strokeWidth={0.3}
            />
          )}
        </g>
      );
    }
    case "porta": {
      const [x, y] = s.a;
      const l = s.largh ?? 9;
      const verticale = s.lato === "ovest" || s.lato === "est";
      const p = 1.9;
      return (
        <g stroke={INCHIOSTRO} strokeWidth={0.6} fill="rgba(255,255,255,0.55)">
          {verticale ? (
            <rect
              x={s.lato === "ovest" ? x : x - p}
              y={y - l / 2}
              width={p}
              height={l}
            />
          ) : (
            <rect
              x={x - l / 2}
              y={s.lato === "nord" ? y : y - p}
              width={l}
              height={p}
            />
          )}
        </g>
      );
    }
    case "zona":
      return (
        <g>
          <rect
            x={s.a[0]}
            y={s.a[1]}
            width={s.largh}
            height={s.alt}
            fill={s.piena ? "rgba(255,255,255,0.5)" : "none"}
            stroke={INCHIOSTRO}
            strokeWidth={0.5}
            strokeDasharray={s.piena ? undefined : "2 1.5"}
          />
          {s.etichetta && (
            /* l'etichetta va appoggiata al bordo alto: al centro finisce
               sotto ai giocatori e ai palloni che stanno dentro la zona */
            <text
              x={s.a[0] + s.largh / 2}
              y={s.a[1] - 0.9}
              textAnchor="middle"
              fontSize={2.6}
              fill={INCHIOSTRO}
              opacity={0.7}
            >
              {s.etichetta}
            </text>
          )}
        </g>
      );
    case "nota":
      return (
        <text
          x={s.a[0]}
          y={s.a[1]}
          textAnchor="middle"
          fontSize={3}
          fontWeight={600}
          fill={INCHIOSTRO}
        >
          {s.testo}
        </text>
      );
  }
}

/**
 * Disegna lo schema di un esercizio a partire dalla sua descrizione a dati.
 * Non e' un'immagine: e' SVG, quindi resta nitido a ogni dimensione, pesa
 * pochi byte e si puo' correggere cambiando un numero.
 */
export function Campo({
  spec,
  className = "",
  adatta = false,
}: {
  spec: SpecCampo;
  className?: string;
  /** true nelle card: l'SVG riempie l'altezza gia' fissata dal contenitore */
  adatta?: boolean;
}) {
  const L = spec.larghezza ?? 100;
  const H = spec.altezza ?? 66;

  return (
    <figure className={`m-0 ${className}`}>
      <svg
        viewBox={`-2 -2 ${L + 4} ${H + 4}`}
        role="img"
        aria-label="Schema dell'esercizio"
        className={adatta ? "block h-full w-full" : "block h-auto w-full"}
      >
        <defs>
          <marker
            id="punta"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 9 5 L 0 9 z" fill={INCHIOSTRO} />
          </marker>
          <pattern id="erba" width={L / 6} height={H} patternUnits="userSpaceOnUse">
            <rect width={L / 12} height={H} fill={ERBA} />
            <rect x={L / 12} width={L / 12} height={H} fill={ERBA_SCURA} />
          </pattern>
        </defs>

        <rect
          x={0}
          y={0}
          width={L}
          height={H}
          rx={1.5}
          fill="url(#erba)"
          stroke={BORDO}
          strokeWidth={0.5}
        />

        {spec.linee === "intero" && (
          <g stroke={LINEA} strokeWidth={0.6} fill="none">
            <line x1={L / 2} y1={0} x2={L / 2} y2={H} />
            <circle cx={L / 2} cy={H / 2} r={H * 0.16} />
          </g>
        )}
        {spec.linee === "meta" && (
          /* mezzo campo: l'area va appoggiata al lato dove sta la porta, cioe'
             a ovest, non in cima */
          <g stroke={LINEA} strokeWidth={0.6} fill="none">
            <rect x={0} y={H * 0.2} width={H * 0.3} height={H * 0.6} />
            <rect x={0} y={H * 0.36} width={H * 0.12} height={H * 0.28} />
          </g>
        )}

        {spec.tratti?.map((t, i) => (
          <DisegnaTratto key={`t${i}`} t={t} i={i} />
        ))}
        {spec.segni.map((s, i) => (
          <DisegnaSegno key={`s${i}`} s={s} />
        ))}
      </svg>

      {spec.didascalia && (
        <figcaption className="mt-1.5 text-center text-[12px] text-muted-foreground">
          {spec.didascalia}
        </figcaption>
      )}
    </figure>
  );
}

/** piccola legenda dei segni, da mettere sotto a uno schema */
export function LegendaCampo() {
  const voci: [string, React.ReactNode][] = [
    [
      "passaggio",
      <line key="p" x1={1} y1={5} x2={19} y2={5} stroke={INCHIOSTRO} strokeWidth={1} markerEnd="url(#punta-l)" />,
    ],
    [
      "conduzione",
      <path key="c" d={onda([1, 5], [19, 5])} fill="none" stroke={INCHIOSTRO} strokeWidth={1} markerEnd="url(#punta-l)" />,
    ],
    [
      "corsa",
      <line key="r" x1={1} y1={5} x2={19} y2={5} stroke={INCHIOSTRO} strokeWidth={1} strokeDasharray="3 2" markerEnd="url(#punta-l)" />,
    ],
  ];

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <svg width="0" height="0" className="absolute">
        <defs>
          <marker
            id="punta-l"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="4"
            markerHeight="4"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 9 5 L 0 9 z" fill={INCHIOSTRO} />
          </marker>
        </defs>
      </svg>
      {voci.map(([nome, disegno]) => (
        <span key={nome} className="flex items-center gap-1.5">
          <svg viewBox="0 0 20 10" className="h-2.5 w-6 shrink-0">
            {disegno}
          </svg>
          <span className="text-[11px] text-muted-foreground">{nome}</span>
        </span>
      ))}
    </div>
  );
}
