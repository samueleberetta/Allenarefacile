import { ESERCIZI } from "@/lib/dati";
import { Foglio, type SchedaStampa } from "@/components/foglio-stampa";

export const metadata = { title: "Stampa seduta — AllenareFacile" };

/**
 * Quali esercizi finiranno nel foglio si sa solo nel browser (la seduta vive
 * nel localStorage), quindi le schede vanno passate tutte. Qui si tiene solo
 * il testo che serve alla stampa: niente varianti ne' testo integrale.
 */
const schede: Record<string, SchedaStampa> = Object.fromEntries(
  ESERCIZI.map((e) => [
    e.id,
    {
      titolo: e.titolo,
      obiettivo: e.obiettivo,
      svolgimento: e.svolgimento,
      materiali: e.materiali,
      schema: e.schema,
    },
  ]),
);

export default function Pagina() {
  return <Foglio schede={schede} />;
}
