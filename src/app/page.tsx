import { Catalogo } from "@/components/catalogo";
import { CATALOGO } from "@/lib/dati";

export default function Pagina() {
  return <Catalogo esercizi={CATALOGO} />;
}
