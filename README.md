# AllenareFacile

Catalogo di esercizi di calcio per allenatori, con builder della seduta e stampa
del modulo "Unità di allenamento".

Risolve un problema concreto: arrivare all'allenamento sapendo già cosa far fare
ai ragazzi, senza cercare fra PDF, YouTube e appunti sparsi.

## Come funziona

1. **Catalogo** (`/`) — 102 esercizi filtrabili per fase, categoria d'età,
   numero di ragazzi presenti, obiettivo e materiale disponibile.
2. **Builder** (`/allenamento`) — gli esercizi si aggiungono con un click e si
   sistemano da soli nella fase giusta. Le fasi sono le 5 della metodologia CSI:

   ```
   1 gioco iniziale / riscaldamento
   2 esercitazione analitica
   3 situazione di gioco
   4 gioco / partita a tema
   5 partita libera / ritorno alla quiete
   ```

   Il totale dei minuti si somma in tempo reale su una seduta tipo da 90', e il
   materiale necessario si aggrega in un'unica lista da portare in campo.
3. **Stampa** (`/allenamento/stampa`) — riproduce il modulo cartaceo delle
   dispense CSI, pronto da stampare o salvare in PDF.

La seduta in lavorazione vive nel `localStorage`: si compone e si stampa senza
account. Il login servirà solo per salvare lo storico.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4.

Il catalogo è un JSON statico nel repo (`src/data/`): non cambia a runtime e non
serve un database. Il modulo `src/lib/dati.ts` è l'unico punto di accesso ai
dati, così passare a Supabase per gli allenamenti salvati non tocca le pagine.

```bash
npm install
npm run dev
```

## Da dove vengono gli esercizi

Dalle dispense del corso allenatori CSI (305 pagine di slide). Gli script in
`lavorazione/` ricostruiscono il catalogo in modo riproducibile:

| script | cosa fa |
| --- | --- |
| `testo_pagine.py` | ricostruisce il testo di ogni slide rispettando le colonne (`pdftotext` mescola il riquadro del titolo alla descrizione) |
| `titoli.py` | ricava il nome dell'esercizio dalla dimensione del font — è così che si ottiene "Il Forziere" invece di "Obiettivo:" |
| `tagga.py` | deduce dal testo fase, materiali, organico, obiettivi e categoria |
| `immagini.mjs` | converte le slide in `.webp` (piena + miniatura) |

I PDF di partenza non sono nel repo.

### Cosa è dedotto e cosa è certo

I tag non sono scritti nelle dispense: vengono ricavati dal testo. Ogni scheda
porta un campo `da_rivedere` con l'elenco di ciò che è stato indovinato.
Allo stato attuale:

- **durata** — quasi mai indicata nelle slide: c'è un default per fase, da
  correggere nel builder;
- **organico** — dedotto dai pattern tipo `4vs4` in 46 schede su 123;
- **categoria d'età** — dedotta dal linguaggio ("bambini", "ragazzi"), da
  rivedere a mano.

## Stato

Prima versione funzionante. Non ci sono ancora account, salvataggio degli
allenamenti, calendario, editor del campo né community.

Gli esercizi sono tratti dalle dispense del corso allenatori CSI e sono qui per
uso personale: prima di aprire il sito al pubblico i testi vanno riscritti e gli
schemi ridisegnati.
