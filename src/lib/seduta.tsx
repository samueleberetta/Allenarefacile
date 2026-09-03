"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Seduta, SlotId, VoceSeduta } from "./tipi";
import { DURATA_SEDUTA, SLOT, slotPredefinito } from "./fasi";
import { indiceDi } from "./indice";

const CHIAVE = "allenarefacile:seduta";

const oggi = () => new Date().toISOString().slice(0, 10);

const VUOTA: Seduta = {
  titolo: "",
  categoria: null,
  data: oggi(),
  durataObiettivo: DURATA_SEDUTA,
  obiettivi: "",
  note: "",
  voci: [],
};

type Ctx = {
  seduta: Seduta;
  pronta: boolean;
  aggiungi: (esercizioId: string, slot?: SlotId) => void;
  rimuovi: (esercizioId: string) => void;
  contiene: (esercizioId: string) => boolean;
  spostaSu: (esercizioId: string) => void;
  spostaGiu: (esercizioId: string) => void;
  cambiaDurata: (esercizioId: string, durata: number) => void;
  cambiaSlot: (esercizioId: string, slot: SlotId) => void;
  modifica: (patch: Partial<Seduta>) => void;
  cambiaDurataObiettivo: (minuti: number) => void;
  svuota: () => void;
  minutiTotali: number;
  materialiTotali: string[];
  perSlot: (slot: SlotId) => VoceSeduta[];
};

const SedutaCtx = createContext<Ctx | null>(null);

export function SedutaProvider({ children }: { children: React.ReactNode }) {
  const [seduta, setSeduta] = useState<Seduta>(VUOTA);
  // `pronta` evita il mismatch di idratazione: al primo render il server non
  // conosce il localStorage, quindi i contatori restano vuoti fino al montaggio
  const [pronta, setPronta] = useState(false);

  useEffect(() => {
    try {
      const salvata = localStorage.getItem(CHIAVE);
      if (salvata) setSeduta({ ...VUOTA, ...JSON.parse(salvata) });
    } catch {
      /* localStorage non disponibile: si parte da una seduta vuota */
    }
    setPronta(true);
  }, []);

  useEffect(() => {
    if (!pronta) return;
    try {
      localStorage.setItem(CHIAVE, JSON.stringify(seduta));
    } catch {
      /* quota piena o storage bloccato: la seduta resta comunque in memoria */
    }
  }, [seduta, pronta]);

  const aggiungi = useCallback((esercizioId: string, slot?: SlotId) => {
    const e = indiceDi(esercizioId);
    if (!e) return;
    setSeduta((s) => {
      if (s.voci.some((v) => v.esercizioId === esercizioId)) return s;
      const destinazione = slot ?? slotPredefinito(e.fase);
      return {
        ...s,
        voci: [
          ...s.voci,
          { esercizioId, slot: destinazione, durata: e.durata_min },
        ],
      };
    });
  }, []);

  const rimuovi = useCallback((esercizioId: string) => {
    setSeduta((s) => ({
      ...s,
      voci: s.voci.filter((v) => v.esercizioId !== esercizioId),
    }));
  }, []);

  const sposta = useCallback((esercizioId: string, delta: number) => {
    setSeduta((s) => {
      const voci = [...s.voci];
      const i = voci.findIndex((v) => v.esercizioId === esercizioId);
      if (i < 0) return s;
      // ci si muove solo dentro il proprio slot
      const fratelli = voci.filter((v) => v.slot === voci[i].slot);
      const j = fratelli.indexOf(voci[i]) + delta;
      if (j < 0 || j >= fratelli.length) return s;
      const bersaglio = voci.indexOf(fratelli[j]);
      [voci[i], voci[bersaglio]] = [voci[bersaglio], voci[i]];
      return { ...s, voci };
    });
  }, []);

  const valore = useMemo<Ctx>(() => {
    const minutiTotali = seduta.voci.reduce((t, v) => t + v.durata, 0);

    const materialiTotali = Array.from(
      new Set(
        seduta.voci.flatMap((v) => indiceDi(v.esercizioId)?.materiali ?? []),
      ),
    ).sort();

    return {
      seduta,
      pronta,
      aggiungi,
      rimuovi,
      contiene: (id) => seduta.voci.some((v) => v.esercizioId === id),
      spostaSu: (id) => sposta(id, -1),
      spostaGiu: (id) => sposta(id, +1),
      cambiaDurata: (id, durata) =>
        setSeduta((s) => ({
          ...s,
          voci: s.voci.map((v) =>
            v.esercizioId === id
              ? { ...v, durata: Math.max(1, Math.min(60, durata || 0)) }
              : v,
          ),
        })),
      cambiaSlot: (id, slot) =>
        setSeduta((s) => ({
          ...s,
          voci: s.voci.map((v) =>
            v.esercizioId === id ? { ...v, slot } : v,
          ),
        })),
      modifica: (patch) => setSeduta((s) => ({ ...s, ...patch })),
      cambiaDurataObiettivo: (minuti) =>
        setSeduta((s) => ({
          ...s,
          durataObiettivo: Math.max(20, Math.min(180, Math.round(minuti) || DURATA_SEDUTA)),
        })),
      svuota: () => setSeduta({ ...VUOTA, data: oggi() }),
      minutiTotali,
      materialiTotali,
      perSlot: (slot) => seduta.voci.filter((v) => v.slot === slot),
    };
  }, [seduta, pronta, aggiungi, rimuovi, sposta]);

  return <SedutaCtx.Provider value={valore}>{children}</SedutaCtx.Provider>;
}

export function useSeduta() {
  const ctx = useContext(SedutaCtx);
  if (!ctx) throw new Error("useSeduta va usato dentro <SedutaProvider>");
  return ctx;
}

export { DURATA_SEDUTA, SLOT };
