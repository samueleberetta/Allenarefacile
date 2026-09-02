"use client";

import { slotPredefinito } from "@/lib/fasi";
import { useSeduta } from "@/lib/seduta";
import type { FaseId } from "@/lib/tipi";

export function BottoneAggiungi({ id, fase }: { id: string; fase: FaseId }) {
  const { contiene, aggiungi, rimuovi } = useSeduta();
  const dentro = contiene(id);

  return (
    <button
      type="button"
      onClick={() => (dentro ? rimuovi(id) : aggiungi(id, slotPredefinito(fase)))}
      aria-pressed={dentro}
      className={`w-full rounded-lg px-4 py-3 text-sm font-semibold transition ${
        dentro
          ? "bg-campo-100 text-campo-800 hover:bg-red-50 hover:text-red-700"
          : "bg-stone-900 text-white hover:bg-campo-700"
      }`}
    >
      {dentro ? "✓ Nella seduta — togli" : "+ Aggiungi alla seduta"}
    </button>
  );
}
