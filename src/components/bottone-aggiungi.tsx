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
      className={`w-full rounded-2xl px-4 py-3 text-sm font-semibold transition ${
        dentro
          ? "bg-accent text-primary hover:bg-red-50 hover:text-red-700"
          : "bg-foreground text-primary-foreground hover:bg-primary/90"
      }`}
    >
      {dentro ? "✓ Nella seduta — togli" : "+ Aggiungi alla seduta"}
    </button>
  );
}
