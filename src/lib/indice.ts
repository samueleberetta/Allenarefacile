import grezzo from "@/data/indice.json";
import type { FaseId, Materiale } from "./tipi";

/**
 * Versione minima del catalogo (28 KB invece di 271): solo i campi che servono
 * per contare, ordinare e stampare una seduta. Il provider della seduta e' nel
 * layout, quindi finisce nel bundle di ogni pagina: qui il peso conta.
 */
export type VoceIndice = {
  id: string;
  titolo: string;
  fase: FaseId;
  fase_label: string;
  numero: string | null;
  durata_min: number;
  materiali: Materiale[];
  giocatori_min: number | null;
  giocatori_max: number | null;
};

export const INDICE = grezzo as unknown as VoceIndice[];

const perId = new Map(INDICE.map((e) => [e.id, e]));

export const indiceDi = (id: string) => perId.get(id);
