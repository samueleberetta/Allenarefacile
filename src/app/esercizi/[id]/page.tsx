import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ESERCIZI, esercizioDi } from "@/lib/dati";
import { ETICHETTA_CATEGORIA, ETICHETTA_OBIETTIVO } from "@/lib/fasi";
import { EtichettaFase } from "@/components/scheda-esercizio";
import { Campo, LegendaCampo } from "@/components/campo";
import { CAMPI } from "@/data/campi";
import { schemaPer } from "@/lib/modelli-campo";
import { BottoneAggiungi } from "@/components/bottone-aggiungi";

export function generateStaticParams() {
  return ESERCIZI.map((e) => ({ id: e.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const e = esercizioDi((await params).id);
  return { title: e ? `${e.titolo} — AllenareFacile` : "Esercizio" };
}

function Sezione({
  titolo,
  testo,
}: {
  titolo: string;
  testo: string | null;
}) {
  if (!testo) return null;
  return (
    <section>
      <h2 className="etichetta mb-1.5">
        {titolo}
      </h2>
      <p className="text-[15px] leading-relaxed whitespace-pre-line text-foreground">
        {testo}
      </p>
    </section>
  );
}

export default async function Pagina({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const e = esercizioDi((await params).id);
  if (!e) notFound();
  const campo = CAMPI[e.id] ?? schemaPer(e);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <Link
        href="/"
        className="etichetta mb-5 inline-block hover:text-foreground"
      >
        ← Torna al catalogo
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="overflow-hidden rounded-[var(--radius)] border border-border bg-card p-3">
          {campo ? (
            <>
              <Campo spec={campo} />
              <div className="mt-2">
                <LegendaCampo />
              </div>
            </>
          ) : (
            <Image
              src={e.schema}
              alt={`Schema dell'esercizio ${e.titolo}`}
              width={1100}
              height={790}
              priority
              className="h-auto w-full rounded-lg"
            />
          )}
        </div>

        <div className="space-y-5">
          <div>
            <EtichettaFase fase={e.fase} />
            <h1 className="titolo mt-1 text-[34px] leading-none font-bold tracking-tight">
              {e.titolo}
            </h1>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-[var(--radius)] border border-border bg-card p-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="etichetta">
                Durata
              </dt>
              <dd className="cifre mt-0.5 text-[17px]">
                {e.durata_min}′
              </dd>
            </div>
            <div>
              <dt className="etichetta">
                Giocatori
              </dt>
              <dd className="cifre mt-0.5 text-[17px]">
                {e.giocatori_min === null ? "liberi" : `da ${e.giocatori_min}`}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="etichetta">
                Categoria
              </dt>
              <dd className="cifre mt-0.5 text-[17px]">
                {e.categorie.map((c) => ETICHETTA_CATEGORIA[c]).join(" · ")}
              </dd>
            </div>
          </dl>

          <BottoneAggiungi id={e.id} fase={e.fase} />

          <Sezione titolo="Obiettivo" testo={e.obiettivo} />
          <Sezione titolo="Svolgimento" testo={e.svolgimento} />
          <Sezione titolo="Varianti" testo={e.varianti} />

          {e.materiali.length > 0 && (
            <section>
              <h2 className="etichetta mb-1.5">
                Materiale
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {e.materiali.map((m) => (
                  <span
                    key={m}
                    className="rounded-full bg-muted px-2.5 py-1 text-[13px] text-foreground"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </section>
          )}

          {e.obiettivi.length > 0 && (
            <section>
              <h2 className="etichetta mb-1.5">
                Aree di lavoro
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {e.obiettivi.map((o) => (
                  <span
                    key={o}
                    className="rounded-full bg-muted px-2.5 py-1 text-[13px] text-foreground"
                  >
                    {ETICHETTA_OBIETTIVO[o] ?? o}
                  </span>
                ))}
              </div>
            </section>
          )}

          <p className="border-t border-border pt-4 text-[12px] text-muted-foreground">
            Fonte: {e.fonte} — dispense corso allenatori CSI
            {e.da_rivedere.length > 0 && (
              <> · dati dedotti dal testo: {e.da_rivedere.join(", ")}</>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
