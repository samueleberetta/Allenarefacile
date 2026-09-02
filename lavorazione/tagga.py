#!/usr/bin/env python3
"""Trasforma catalogo.json (schede grezze) in esercizi.json (schede taggate).

I tag non sono scritti nelle dispense: vengono dedotti dal testo.
Tutto quello che viene dedotto finisce anche in `da_rivedere` cosi' si sa
cosa e' stato indovinato e cosa e' certo.
"""
import io, json, re, unicodedata
from collections import Counter

SRC = "catalogo.json"
DST = "esercizi.json"

# titoli ricavati dalla dimensione del font (vedi titoli.py)
TITOLI = json.load(io.open("titoli.json", encoding="utf-8"))
# testo ricostruito per colonne (vedi testo_pagine.py): molto piu' pulito
# di pdftotext, che mescola il riquadro del titolo alla descrizione
TESTI = json.load(io.open("testi.json", encoding="utf-8"))
GENERICO_TIT = re.compile(
    r"^\s*(gioco iniziale|esercitazione|tecnica|analitica|situazione|"
    r"partite? a tema|partita|seduta|riscaldamento)\b[\s\d.n°ºbis-]*$", re.I)

# --- vocabolari -----------------------------------------------------------

MATERIALI = {
    "conetti": r"conett|\bconi\b|\bcono\b",
    "cinesini": r"cinesin",
    "palloni": r"pallon|\bpalla\b|\bpalle\b",
    "casacche": r"casacc|pettorin",
    "porte": r"\bporte\b|\bporta\b(?! la palla)|porticin|portier",
    "ostacoli": r"ostacol",
    "cerchi": r"cerchi",
    "paletti": r"palett|birill",
}

OBIETTIVI = {
    "tecnica": r"tecnic|guida|conduzion|dribbling|passagg|ricezion|controllo|tiro|calciare|stop\b",
    "tattica_individuale": r"tattica individual|smarcament|1\s*vs\s*1|uno contro uno|marcament",
    "tattica_squadra": r"tattica collettiv|tattica di squadr|possesso palla|ampiezza|profondit|reparto|difesa a",
    "coordinazione": r"coordinat|orientament|\britmo\b|differenziazion|reazion|equilibri|schemi motori",
    "condizionale": r"resistenz|rapidit|velocit|\bforza\b|potenz",
    "socio_relazionale": r"collabora|relazional|socializ|squadra unita|rispetto",
}

# fasce d'eta' usate dalle dispense CSI
CATEGORIE = ["6-8", "9-12", "13+"]

# le dispense non indicano quasi mai i minuti: default per fase su una seduta
# tipo da 90', poi l'allenatore li corregge nel builder
DURATA_DEFAULT = {
    "motoria": 15,
    "gioco_iniziale": 15,
    "situazione_analitica": 20,
    "situazione_di_gioco": 20,
    "partita_a_tema": 25,
    "seduta_esempio": 90,
}

FASI_LABEL = {
    "motoria": "Preparazione motoria",
    "gioco_iniziale": "Gioco iniziale / riscaldamento",
    "situazione_analitica": "Esercitazione analitica",
    "situazione_di_gioco": "Situazione di gioco",
    "partita_a_tema": "Gioco / partita a tema",
    "seduta_esempio": "Seduta di esempio",
}

SEZIONI = (r"(OBIETTIV[OI]?\s+PRINCIPALE|OBIETTIV[OI]?|SVOLGIMENTO|VARIANT[EI]?|SVILUPPO|REGOLE|"
           r"DESCRIZIONE|MATERIAL[EI]?|PROGRESSIONE DIDATTICA|NOTE)")


def norm(s):
    """minuscolo senza accenti, per il matching"""
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def pulisci(testo):
    """toglie le righe ripetute dalle slide animate.

    In PowerPoint ogni passo di animazione e' un livello a se': pdftotext li
    estrae tutti, quindi la stessa frase compare 2-3 volte di fila. Tolgo le
    ripetizioni esatte e le righe gia' contenute in una riga precedente.
    """
    viste, fuori = [], []
    for riga in testo.split("\n"):
        r = re.sub(r"\s+", " ", riga).strip()
        if not r:
            fuori.append("")
            continue
        n = norm(r)
        if len(n) > 12 and any(n == v or (len(n) > 25 and n in v) for v in viste):
            continue
        viste.append(n)
        fuori.append(riga.rstrip())
    # niente righe vuote consecutive
    return re.sub(r"\n{3,}", "\n\n", "\n".join(fuori)).strip()


def riflusso(testo):
    """rimette insieme le righe spezzate dall'impaginazione della slide.

    Nel PDF ogni riga e' un a capo: letto in una colonna stretta il testo
    risulta tutto frastagliato. Unisco le righe che continuano la frase e
    tengo a capo solo gli elenchi e le frasi concluse.
    """
    if not testo:
        return testo
    fuori = []
    for riga in testo.split("\n"):
        r = riga.strip()
        if not r:
            continue
        elenco = re.match(r"^([-–—•·]|\d+[.)]|[a-z][.)])\s", r)
        if (fuori and not elenco
                and not re.search(r"[.:;!?]$", fuori[-1])
                and not re.match(r"^[A-Z ]{6,}$", r)):
            fuori[-1] += " " + r
        else:
            fuori.append(r)
    return "\n".join(fuori)


def sezioni(testo):
    """spezza il testo nei blocchi OBIETTIVO / SVOLGIMENTO / VARIANTI / ..."""
    parti, corrente, buf = {}, "_intestazione", []
    for riga in testo.split("\n"):
        m = re.match(rf"^\W*{SEZIONI}\s*[:.]?\s*(.*)$", riga.strip(), re.I)
        if m:
            parti.setdefault(corrente, []).extend(buf)
            buf = []
            corrente = norm(m.group(1)).rstrip("i") if False else norm(m.group(1))
            resto = m.group(2).strip()
            if resto:
                buf.append(resto)
        else:
            buf.append(riga.strip())
    parti.setdefault(corrente, []).extend(buf)
    return {k: "\n".join(v).strip() for k, v in parti.items() if "\n".join(v).strip()}


def chiave(parti, *nomi):
    for n in nomi:
        for k, v in parti.items():
            if k.startswith(n):
                return v
    return None


def titolo_da(intestazione, fallback):
    """il titolo e' la riga tutta maiuscola piu' lunga dell'intestazione"""
    cand = []
    for riga in (intestazione or "").split("\n"):
        r = riga.strip(" -•:\t")
        if len(r) < 4 or len(r) > 60:
            continue
        if re.match(r"^N[°ºo]\s*\d", r, re.I):
            continue
        lettere = [c for c in r if c.isalpha()]
        if lettere and sum(c.isupper() for c in lettere) / len(lettere) > 0.7:
            cand.append(r)
    if cand:
        return max(cand, key=len).title()
    return fallback[:60].title()


def giocatori(testo):
    """deduce min/max giocatori dai pattern NvsN, 'a coppie', 'gruppi di N'"""
    t = norm(testo)
    vs = re.findall(r"(\d+)\s*(?:vs|contro|c)\s*(\d+)", t)
    if vs:
        a, b = max(((int(x), int(y)) for x, y in vs), key=lambda p: p[0] + p[1])
        tot = a + b
        return tot, tot + 4          # +4 = riserve/jolly, tipico nelle dispense
    if re.search(r"a coppie|due a due|in coppia", t):
        return 2, 20
    g = re.search(r"gruppi? di (\d+)", t)
    if g:
        n = int(g.group(1))
        return n * 2, n * 4
    if re.search(r"ogni (?:ragazzo|bambino|giocatore) (?:ha|con) un pallone|tutta la squadra|ognuno", t):
        return 6, 25
    return None, None


def durata(testo):
    m = re.search(r"(\d{1,2})\s*(?:minut|min\b|')", norm(testo))
    if m:
        v = int(m.group(1))
        if 3 <= v <= 45:
            return v
    return None


def trova(testo, vocab):
    t = norm(testo)
    return sorted(k for k, pat in vocab.items() if re.search(pat, t))


def categoria(testo, fase):
    t = norm(testo)
    if re.search(r"bambin|piccol|6\s*[-/ ]\s*8", t):
        return ["6-8", "9-12"]
    if re.search(r"13|14|superiori|adolescen", t):
        return ["13+"]
    if re.search(r"ragazz|9\s*[-/ ]\s*12", t):
        return ["9-12", "13+"]
    return CATEGORIE[:]          # nessun indizio -> vale per tutte


# --- riconoscimento esercizio vs teoria -----------------------------------

# la slide descrive qualcosa che si FA in campo
AZIONE = (r"si dispong|si posizion|si delimit|ogni ragazz|ogni bambin|ogni giocator|"
          r"parton?o\b|al comando|al segnale|\bvince\b|\bpunto\b|realizza|segna|"
          r"squadre|due file|in fila|campo di gioco|area rettangol|passa la palla|"
          r"conduzione|guida la palla|a turno|si gioca|il mister|l.istruttore|l.allenatore")

# la slide spiega un concetto e basta
TEORIA = (r"^\s*e.\s+la capacit|si definisce|va sviluppata|fase sensibile|"
          r"capacita coordinative|capacita condizionali|per fasi\b")


def descrizione(parti, svolg, obiet):
    """il testo dell'esercizio, con fallback a cascata"""
    if svolg and len(svolg.split()) >= 12:
        return svolg
    if obiet:
        # toglie la riga "PRINCIPALE: VELOCITA'" e tiene il resto
        righe = obiet.split("\n")
        resto = "\n".join(righe[1:]).strip() if len(righe) > 1 else ""
        if len(resto.split()) >= 12:
            return resto
    intest = parti.get("_intestazione", "")
    righe = [r for r in intest.split("\n") if r.strip()]
    resto = "\n".join(righe[1:]).strip()
    if len(resto.split()) >= 12:
        return resto
    return svolg or None


# --- pipeline -------------------------------------------------------------

grezzo = json.load(io.open(SRC, encoding="utf-8"))
esercizi, scartate = [], []

for e in grezzo:
    testo = pulisci(TESTI.get(e["id"]) or e["testo"])
    parti = sezioni(testo)
    svolg = chiave(parti, "svolgimento", "descrizione", "sviluppo", "progressione")
    obiet = chiave(parti, "obiettiv")
    var = chiave(parti, "variant", "regole")
    desc = descrizione(parti, svolg, obiet)
    t = norm(testo)

    if e["fase"] == "seduta_esempio":
        pass                                  # le sedute le tengo tutte
    else:
        if re.search(r"viaggio di scoperta|triplice fischio", t):
            scartate.append((e["id"], "citazione"))
            continue
        if not desc or len(desc.split()) < 12:
            scartate.append((e["id"], "testo insufficiente"))
            continue
        azione = re.search(AZIONE, t)
        if not azione and re.search(TEORIA, t, re.M):
            scartate.append((e["id"], "slide di teoria"))
            continue
        if not azione and not var and not trova(testo, MATERIALI):
            scartate.append((e["id"], "nessun indizio di esercizio"))
            continue

    svolg = desc

    gmin, gmax = giocatori(testo)
    dur = durata(testo)
    dedotti = [c for c, v in (("giocatori", gmin), ("durata", dur)) if v is None]

    num = re.search(r"N[°ºo]\s*(\d+\s*(?:BIS)?)", testo, re.I)

    # il titolo buono viene da titoli.py (dimensione del font); se anche li'
    # la slide non ha un nome proprio si ripiega su "fase n.X"
    titolo = TITOLI.get(e["id"])
    if not titolo or GENERICO_TIT.match(titolo):
        titolo = FASI_LABEL[e["fase"]]
        if num:
            titolo += f" n.{num.group(1).strip()}"

    esercizi.append({
        "id": e["id"],
        "titolo": titolo,
        "numero": num.group(1).strip() if num else None,
        "fase": e["fase"],
        "fase_label": FASI_LABEL[e["fase"]],
        "obiettivo": riflusso(obiet),
        "svolgimento": riflusso(svolg),
        "varianti": riflusso(var),
        "categorie": categoria(testo, e["fase"]),
        "giocatori_min": gmin,
        "giocatori_max": gmax,
        "durata_min": dur or DURATA_DEFAULT[e["fase"]],
        "materiali": trova(testo, MATERIALI),
        "obiettivi": trova(testo, OBIETTIVI),
        "schema": f"/schemi/{e['id']}.webp",
        "fonte": e["fonte"],
        "testo_completo": testo,
        "da_rivedere": dedotti,
    })

io.open(DST, "w", encoding="utf-8").write(json.dumps(esercizi, ensure_ascii=False, indent=1))

print(f"schede tenute : {len(esercizi)}")
print(f"schede scartate: {len(scartate)}  {Counter(m for _, m in scartate)}")
print("per fase      :", dict(Counter(x['fase'] for x in esercizi)))
print("con giocatori :", sum(1 for x in esercizi if x['giocatori_min']))
print("con durata    :", sum(1 for x in esercizi if 'durata' not in x['da_rivedere']))
print("con materiali :", sum(1 for x in esercizi if x['materiali']))
print("con obiettivi :", sum(1 for x in esercizi if x['obiettivi']))
print("con svolgiment:", sum(1 for x in esercizi if x['svolgimento']))

# indice leggero: e' quello che viene caricato su ogni pagina dal provider
# della seduta, quindi contiene solo i campi che servono a contare e stampare
indice = [{k: e[k] for k in ("id", "titolo", "fase", "fase_label", "numero",
                             "durata_min", "materiali", "giocatori_min",
                             "giocatori_max")}
          for e in esercizi]
io.open("indice.json", "w", encoding="utf-8").write(
    json.dumps(indice, ensure_ascii=False, indent=0))
print("indice leggero:", len(json.dumps(indice, ensure_ascii=False)) // 1024, "KB")
