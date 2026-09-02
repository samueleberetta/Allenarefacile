#!/usr/bin/env python3
"""Ricostruisce il testo di ogni slide rispettando le colonne.

`pdftotext -layout` legge riga per riga tutta la larghezza della pagina, cosi'
il riquadro del titolo a sinistra ("GIOCO INIZIALE", "N° 1", "IL FORZIERE")
finisce spezzettato dentro la descrizione. Nelle dispense la descrizione sta
quasi sempre nella colonna di destra: con le coordinate di pdftohtml -xml si
puo' prendere solo quella.

Scrive testi.json = { "d1p041": "SVOLGIMENTO: ...", ... }
"""
import io, json, re, html
import xml.etree.ElementTree as ET

# una riga della colonna di destra inizia dopo questa frazione della larghezza
CONFINE = 0.34


def righe(pagina):
    altezza = int(pagina.get("height", 892))
    fuori, viste = [], []
    for t in pagina.iter("text"):
        testo = html.unescape(re.sub(r"<[^>]+>", "", "".join(t.itertext())))
        testo = re.sub(r"\s+", " ", testo).strip()
        if not testo:
            continue
        top = int(t.get("top", 0))
        if top > altezza * 0.9:          # footer col logo CSI
            continue
        # le slide animate ripetono lo stesso testo su piu' livelli
        chiave = (top // 6, testo.lower())
        if chiave in viste:
            continue
        viste.append(chiave)
        fuori.append({
            "top": top,
            "left": int(t.get("left", 0)),
            "w": int(t.get("width", 0)),
            "testo": testo,
        })
    return fuori


def componi(rs, larghezza):
    """unisce i frammenti in righe vere, raggruppando per coordinata verticale"""
    linee = {}
    for r in rs:
        linee.setdefault(r["top"] // 8, []).append(r)
    fuori = []
    for k in sorted(linee):
        pezzi = sorted(linee[k], key=lambda r: r["left"])
        fuori.append(" ".join(p["testo"] for p in pezzi))
    return fuori


def testo_pagina(pagina):
    rs = righe(pagina)
    if not rs:
        return ""
    larghezza = int(pagina.get("width", 1262))

    destra = [r for r in rs if r["left"] >= larghezza * CONFINE]
    car_destra = sum(len(r["testo"]) for r in destra)
    car_tutto = sum(len(r["testo"]) for r in rs)

    # se il grosso del testo sta a destra e' una slide a due colonne: la
    # colonna sinistra e' solo il riquadro del titolo e va scartata
    scelte = destra if car_tutto and car_destra / car_tutto > 0.6 else rs

    linee = componi(scelte, larghezza)

    # ripulitura finale: righe duplicate e residui del riquadro titolo
    viste, pulite = set(), []
    for l in linee:
        n = l.lower()
        if n in viste:
            continue
        viste.add(n)
        if re.fullmatch(r"[\W\dnN°ºo ]{0,12}", l):
            continue
        pulite.append(l)
    return "\n".join(pulite).strip()


if __name__ == "__main__":
    fuori = {}
    for d in ["1", "2", "3"]:
        radice = ET.parse(f"xml_{d}.xml").getroot()
        for pagina in radice.iter("page"):
            n = int(pagina.get("number"))
            t = testo_pagina(pagina)
            if t:
                fuori[f"d{d}p{n:03d}"] = t
    io.open("testi.json", "w", encoding="utf-8").write(
        json.dumps(fuori, ensure_ascii=False, indent=1))
    print("pagine con testo:", len(fuori))
    for k in ["d1p041", "d1p045"]:
        print(f"\n### {k}\n{fuori.get(k, '')[:380]}")
