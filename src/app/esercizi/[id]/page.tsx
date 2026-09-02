import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ESERCIZI, esercizioDi } from "@/lib/dati";
import { ETICHETTA_CATEGORIA, ETICHETTA_OBIETTIVO } from "@/lib/fasi";
import { ChipFase } from "@/components/card-esercizio";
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
      <h2 className="mb-1.5 text-[11px] font-bold tracking-wider text-stone-400 uppercase">
        {titolo}
      </h2>
      <p className="text-[15px] leading-relaxed whitespace-pre-line text-stone-700">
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <Link
        href="/"
        className="mb-4 inline-block text-sm font-medium text-stone-500 hover:text-stone-900"
      >
        ← Torna al catalogo
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
          <Image
            src={e.schema}
            alt={`Schema dell'esercizio ${e.titolo}`}
            width={1100}
            height={790}
            priority
            className="h-auto w-full"
          />
        </div>

        <div className="space-y-5">
          <div>
            <ChipFase fase={e.fase} />
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900">
              {e.titolo}
            </h1>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-xl border border-stone-200 bg-white p-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-[11px] tracking-wider text-stone-400 uppercase">
                Durata
              </dt>
              <dd className="mt-0.5 font-semibold text-stone-900">
                {e.durata_min}′
              </dd>
            </div>
            <div>
              <dt className="text-[11px] tracking-wider text-stone-400 uppercase">
                Giocatori
              </dt>
              <dd className="mt-0.5 font-semibold text-stone-900">
                {e.giocatori_min === null ? "liberi" : `da ${e.giocatori_min}`}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[11px] tracking-wider text-stone-400 uppercase">
                Categoria
              </dt>
              <dd className="mt-0.5 font-semibold text-stone-900">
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
              <h2 className="mb-1.5 text-[11px] font-bold tracking-wider text-stone-400 uppercase">
                Materiale
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {e.materiali.map((m) => (
                  <span
                    key={m}
                    className="rounded-full bg-stone-100 px-2.5 py-1 text-[13px] text-stone-700"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </section>
          )}

          {e.obiettivi.length > 0 && (
            <section>
              <h2 className="mb-1.5 text-[11px] font-bold tracking-wider text-stone-400 uppercase">
                Aree di lavoro
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {e.obiettivi.map((o) => (
                  <span
                    key={o}
                    className="rounded-full bg-stone-100 px-2.5 py-1 text-[13px] text-stone-700"
                  >
                    {ETICHETTA_OBIETTIVO[o] ?? o}
                  </span>
                ))}
              </div>
            </section>
          )}

          <p className="border-t border-stone-200 pt-4 text-[12px] text-stone-400">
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
