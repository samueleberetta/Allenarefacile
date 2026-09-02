#!/usr/bin/env python3
"""Ricava il titolo vero di ogni slide dalla dimensione del testo.

pdftotext perde le dimensioni dei caratteri, cosi' i titoli finivano per essere
"Obiettivo:". In `pdftohtml -xml` l'attributo height di ogni riga e' un ottimo
proxy del corpo del font: nelle dispense i titoli stanno a 42, il testo a 21-24.

Il gruppo piu' grande contiene sia l'etichetta di fase ("GIOCO INIZIALE") sia il
numero ("N° 5") sia il nome vero ("GUIDA A DIFFICOLTA' CRESCENTI"): si scartano
i primi due e resta il nome.

Scrive titoli.json = { "d1p045": "Guida a Difficolta' Crescenti", ... }
"""
import io, json, re, html
import xml.etree.ElementTree as ET

MINUSCOLE = {"di", "del", "della", "dei", "delle", "e", "a", "al", "in", "con",
             "la", "il", "lo", "i", "gli", "le", "un", "una", "per", "su",
             "da", "dal", "tra", "fra", "o", "vs", "non", "che", "alla", "ai"}

# frammenti che non sono mai il nome dell'esercizio
SCARTA = re.compile(
    r"^\s*(obiettiv|svolgiment|variant|svilupp|regole|material|descrizion|"
    r"note|progressione|esempio|csi|formazione)", re.I)

# etichette di fase: presenti su quasi ogni slide, non identificano l'esercizio
GENERICO = re.compile(
    r"^\s*(\d[a-z°ª]?\s*fase\s*:?|gioco iniziale|esercitazione(\s+tecnica)?|"
    r"situazione (analitica|di gioco)|partite? (a tema|libera)|"
    r"giochi e partite|seduta di allenamento|unita'?|riscaldamento|"
    r"n\s*[°ºo]?\s*\d*\s*(bis)?|[\d°ºn\s.,:;•·–—-]+)\s*$", re.I)


def bello(s):
    s = re.sub(r"\s+", " ", s).strip(" -–—:•·\t")
    s = s.replace("’", "'").replace("…", "")
    s = re.sub(r"\s*\bN\s*[°ºo]?\s*\d+\s*(BIS)?\b", " ", s, flags=re.I)
    s = re.sub(r"\s+", " ", s).strip(" -–—:•·")
    if not s:
        return None
    lettere = [c for c in s if c.isalpha()]
    if not lettere:
        return None
    if sum(c.isupper() for c in lettere) / len(lettere) > 0.8:
        parole = []
        for i, p in enumerate(s.lower().split()):
            parole.append(p if i and p in MINUSCOLE else p[:1].upper() + p[1:])
        s = " ".join(parole)
    return s


def righe_pagina(pagina):
    altezza = int(pagina.get("height", 892))
    fonts = {f.get("id"): int(f.get("size", 0)) for f in pagina.iter("fontspec")}
    viste, righe = set(), []
    for t in pagina.iter("text"):
        testo = html.unescape(re.sub(r"<[^>]+>", "", "".join(t.itertext()))).strip()
        if not testo or SCARTA.match(testo):
            continue
        top, left = int(t.get("top", 0)), int(t.get("left", 0))
        if top > altezza * 0.88:          # footer col logo CSI
            continue
        h = int(t.get("height", 0)) or fonts.get(t.get("font"), 0)
        if (top, left, testo) in viste:   # le slide animate ripetono le righe
            continue
        viste.add((top, left, testo))
        righe.append({"h": h, "top": top, "left": left, "testo": testo})
    return righe


def blocchi(righe, h):
    """unisce in blocchi le righe della stessa misura vicine verticalmente"""
    gruppo = sorted([r for r in righe if abs(r["h"] - h) <= 2],
                    key=lambda r: (r["top"], r["left"]))
    fuori, corrente, ultimo = [], [], None
    for r in gruppo:
        if ultimo is not None and r["top"] - ultimo > max(h, 12) * 1.6:
            fuori.append(corrente)
            corrente = []
        if r["testo"] not in corrente:    # le slide animate ripetono le righe
            corrente.append(r["testo"])
        ultimo = r["top"]
    if corrente:
        fuori.append(corrente)
    return [" ".join(b) for b in fuori]


def titolo_pagina(pagina):
    righe = righe_pagina(pagina)
    if not righe:
        return None

    # l'etichetta di fase e il numero stanno nello stesso corpo del nome vero:
    # vanno tolti riga per riga, prima di unire, altrimenti finiscono nel titolo
    utili = [r for r in righe if not GENERICO.match(bello(r["testo"]) or "")]

    for insieme in (utili, righe):
        if not insieme:
            continue
        misure = sorted({r["h"] for r in insieme}, reverse=True)
        for h in misure[:3]:
            for b in blocchi(insieme, h):
                t = bello(b)
                if t and 3 < len(t) <= 70 and not GENERICO.match(t):
                    return t
    # nessun nome proprio: meglio l'etichetta di fase che niente
    for h in sorted({r["h"] for r in righe}, reverse=True)[:1]:
        for b in blocchi(righe, h):
            t = bello(b)
            if t and 3 < len(t) <= 70:
                return t
    return None


def titoli_da(path, dispensa):
    radice = ET.parse(path).getroot()
    fuori = {}
    for pagina in radice.iter("page"):
        t = titolo_pagina(pagina)
        if t:
            fuori[f"d{dispensa}p{int(pagina.get('number')):03d}"] = t
    return fuori


if __name__ == "__main__":
    tutti = {}
    for d in ["1", "2", "3"]:
        tutti.update(titoli_da(f"xml_{d}.xml", d))
    io.open("titoli.json", "w", encoding="utf-8").write(
        json.dumps(tutti, ensure_ascii=False, indent=1))
    print("titoli estratti:", len(tutti))
