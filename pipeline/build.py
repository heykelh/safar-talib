"""Couches silver et gold : contrôle, assemble et publie les données lues par l'application.

Règle d'or : le texte source n'est JAMAIS réécrit. Il est publié octet pour octet ; seuls les
espaces en début et fin de texte sont retirés (aucune normalisation Unicode, aucune correction).
Tout le reste est contrôlé, pas corrigé. Une erreur repérée se signale dans le registre de
relecture, elle ne se corrige pas en silence.

Si un contrôle échoue, rien n'est publié.

Usage (depuis la racine du dépôt) :
    python pipeline/build.py
"""

from __future__ import annotations

import csv
import hashlib
import json
import sys
import unicodedata
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
BRONZE = RACINE / "data" / "bronze"
MANIFESTE = RACINE / "data" / "manifeste.json"
REGISTRE = RACINE / "data" / "relecture" / "registre.csv"
QUETES = RACINE / "data" / "quetes" / "nawawi.json"
SORTIE = RACINE / "web" / "src" / "data" / "nawawi.json"

RECUEIL = "nawawi"
NOMBRE_ATTENDU = 42
# langue du texte -> (édition source, élément de relecture)
EDITIONS = {
    "ar": ("ara-nawawi", "texte_ar"),
    "fr": ("fra-nawawi", "traduction_fr"),
    "en": ("eng-nawawi", "traduction_en"),
}
ELEMENTS = {"texte_ar", "traduction_fr", "traduction_en", "quete"}
STATUTS_RELECTURE = {"non_relu", "valide", "a_corriger"}
STATUTS_QUETE = {"brouillon", "valide"}
# Blocs Unicode de l'écriture arabe (arabe, supplément, formes de présentation A et B)
PLAGES_ARABES = ((0x0600, 0x06FF), (0x0750, 0x077F), (0xFB50, 0xFDFF), (0xFE70, 0xFEFF))


class ControleEchoue(Exception):
    pass


def verifier(condition: bool, message: str) -> None:
    if not condition:
        raise ControleEchoue(message)


def charger_bronze(edition: str, manifeste: dict) -> dict:
    chemin = BRONZE / f"{edition}.json"
    verifier(chemin.exists(), f"{chemin} absent : lance d'abord pipeline/ingest.py")
    contenu = chemin.read_bytes()
    attendu = manifeste.get(edition, {}).get("sha256")
    verifier(attendu is not None, f"{edition} absent du manifeste")
    verifier(hashlib.sha256(contenu).hexdigest() == attendu, f"{edition} : empreinte différente du manifeste")
    return json.loads(contenu)


def part_arabe(texte: str) -> float:
    lettres = [c for c in texte if c.isalpha()]
    if not lettres:
        return 0.0
    arabes = sum(1 for c in lettres if any(debut <= ord(c) <= fin for debut, fin in PLAGES_ARABES))
    return arabes / len(lettres)


def controler_edition(nom: str, donnees: dict, langue: str) -> dict[int, dict]:
    hadiths = donnees.get("hadiths", [])
    verifier(len(hadiths) == NOMBRE_ATTENDU, f"{nom} : {len(hadiths)} hadiths au lieu de {NOMBRE_ATTENDU}")
    par_numero: dict[int, dict] = {}
    for h in hadiths:
        n = h["hadithnumber"]
        verifier(isinstance(n, int), f"{nom} : numéro non entier {n!r}")
        verifier(n not in par_numero, f"{nom} : numéro {n} en double")
        verifier(h.get("arabicnumber") == n, f"{nom} n°{n} : arabicnumber différent ({h.get('arabicnumber')})")
        texte = h.get("text", "")
        verifier(bool(texte.strip()), f"{nom} n°{n} : texte vide")
        verifier(not any(unicodedata.category(c) == "Cc" and c not in "\n\t" for c in texte), f"{nom} n°{n} : caractère de contrôle")
        ratio = part_arabe(texte)
        if langue == "ar":
            verifier(ratio > 0.95, f"{nom} n°{n} : texte arabe suspect (part arabe {ratio:.0%})")
        else:
            verifier(ratio < 0.05, f"{nom} n°{n} : traduction suspecte (part arabe {ratio:.0%})")
        par_numero[n] = h
    verifier(sorted(par_numero) == list(range(1, NOMBRE_ATTENDU + 1)), f"{nom} : numérotation non continue de 1 à {NOMBRE_ATTENDU}")
    return par_numero


def lire_registre() -> dict[tuple[int, str], dict]:
    registre: dict[tuple[int, str], dict] = {}
    with REGISTRE.open(encoding="utf-8", newline="") as f:
        for ligne in csv.DictReader(f):
            if ligne["recueil"] != RECUEIL:
                continue
            n, element, statut = int(ligne["numero"]), ligne["element"], ligne["statut"]
            verifier(1 <= n <= NOMBRE_ATTENDU, f"registre : numéro {n} hors limites")
            verifier(element in ELEMENTS, f"registre : élément inconnu {element!r}")
            verifier(statut in STATUTS_RELECTURE, f"registre : statut inconnu {statut!r}")
            if statut == "valide":
                verifier(bool(ligne["relu_par"].strip()), f"registre n°{n} {element} : 'valide' sans relecteur")
            registre[(n, element)] = {
                "statut": statut,
                "relu_par": ligne["relu_par"].strip() or None,
                "date": ligne["date"].strip() or None,
                "remarque": ligne["remarque"].strip() or None,
            }
    return registre


def lire_quetes() -> dict[int, dict]:
    quetes: dict[int, dict] = {}
    for q in json.loads(QUETES.read_text(encoding="utf-8")):
        n = q["numero"]
        verifier(1 <= n <= NOMBRE_ATTENDU, f"quêtes : numéro {n} hors limites")
        verifier(n not in quetes, f"quêtes : numéro {n} en double")
        verifier(q["statut"] in STATUTS_QUETE, f"quêtes n°{n} : statut inconnu {q['statut']!r}")
        verifier(bool(q.get("quete_fr", "").strip()) and bool(q.get("quete_en", "").strip()), f"quêtes n°{n} : texte français ou anglais manquant")
        if q["statut"] == "valide":
            verifier(bool(q.get("relu_par")), f"quêtes n°{n} : 'valide' sans relecteur")
        quetes[n] = {"fr": q["quete_fr"].strip(), "en": q["quete_en"].strip(), "statut": q["statut"], "relu_par": q.get("relu_par")}
    return quetes


def statut(registre: dict, n: int, element: str) -> dict:
    return registre.get((n, element), {"statut": "non_relu", "relu_par": None, "date": None, "remarque": None})


def main() -> int:
    try:
        manifeste = json.loads(MANIFESTE.read_text(encoding="utf-8"))
        textes = {
            langue: controler_edition(edition, charger_bronze(edition, manifeste), langue)
            for langue, (edition, _) in EDITIONS.items()
        }
        registre = lire_registre()
        quetes = lire_quetes()
    except ControleEchoue as e:
        print(f"CONTRÔLE ÉCHOUÉ : {e}\nRien n'a été publié.", file=sys.stderr)
        return 1

    hadiths = []
    for n in range(1, NOMBRE_ATTENDU + 1):
        publies, relectures, sources = {}, {}, {}
        for langue, (edition, element) in EDITIONS.items():
            brut = textes[langue][n]["text"]
            publie = brut.strip()
            if publie.encode("utf-8") not in brut.encode("utf-8"):
                print(f"CONTRÔLE ÉCHOUÉ : n°{n} ({langue}) le texte publié diffère du texte source.\nRien n'a été publié.", file=sys.stderr)
                return 1
            publies[langue] = publie
            relectures[element] = statut(registre, n, element)
            sources[langue] = {"edition": edition, "url": manifeste[edition]["url"]}

        en_correction = any(r["statut"] == "a_corriger" for r in relectures.values())
        hadiths.append(
            {
                "numero": n,
                "en_correction": en_correction,
                "textes": None if en_correction else publies,
                "relecture": relectures,
                "quete": quetes.get(n),
                "sources": sources,
                "commit": manifeste["ara-nawawi"]["commit"],
            }
        )

    sortie = {
        "recueil": RECUEIL,
        "licence_source": "Unlicense (domaine public)",
        "depot_source": "https://github.com/fawazahmed0/hadith-api",
        "hadiths": hadiths,
    }
    SORTIE.parent.mkdir(parents=True, exist_ok=True)
    SORTIE.write_text(json.dumps(sortie, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    valides = sum(1 for h in hadiths if all(r["statut"] == "valide" for r in h["relecture"].values()))
    print(f"Contrôles OK : {len(hadiths)} hadiths, arabe, français et anglais alignés.")
    print("Textes publiés identiques aux textes sources (octet pour octet).")
    print(f"Relecture : {valides}/{len(hadiths)} entièrement validés, {sum(h['en_correction'] for h in hadiths)} en correction.")
    print(f"Quêtes : {sum(1 for q in quetes.values() if q['statut'] == 'valide')} validées, {sum(1 for q in quetes.values() if q['statut'] == 'brouillon')} pas encore relues.")
    print(f"Publié : {SORTIE.relative_to(RACINE)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
