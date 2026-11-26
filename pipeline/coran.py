"""Coran : contrôle, contre-vérification et publication du texte et de ses traductions.

Texte affiché : mushaf de Médine (rasm uthmani, lecture Hafs), version 13 du Complexe du roi Fahd.
Texte de contrôle : saisie indépendante de Khaled Hosny. Il n'est jamais affiché ; il sert à vérifier,
verset par verset, lettres ET voyelles, que le texte affiché n'a pas été altéré.

Une seule modification du texte affiché est permise, documentée et vérifiée :
retirer l'espace parasite que la conversion du dépôt source a inséré entre un tanwin et l'alif
(ou le ya) qui le suit dans le même mot (exemple : « هُدٗ ى » redevient « هُدٗى »).
La contre-vérification prouve que ces lettres appartiennent bien au même mot.

Si un contrôle échoue, rien n'est publié.

Usage (depuis la racine du dépôt, après pipeline/ingest.py) :
    python pipeline/coran.py
"""

from __future__ import annotations

import difflib
import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from phonetique import phonetique, squelette_calcule, squelette_publie, transcrire_verset  # noqa: E402

RACINE = Path(__file__).resolve().parent.parent
BRONZE = RACINE / "data" / "bronze"
MANIFESTE = RACINE / "data" / "manifeste.json"
ECARTS = RACINE / "data" / "coran" / "ecarts-connus.json"
ECARTS_PHONETIQUE = RACINE / "data" / "coran" / "ecarts-phonetique.json"
SORTIE_SOURATES = RACINE / "web" / "public" / "coran" / "sourates"
SORTIE_INDEX = RACINE / "web" / "src" / "data" / "coran.json"

AFFICHE = "ara-quranuthmanihaf"
CONTROLE = "ara-qurankhaledhosn"
PHONETIQUE_PUBLIEE = "ara-quranphoneticst"  # contrôle de la phonétique calculée, jamais affichée
TRADUCTIONS = {"fr": "fra-muhammadhamidul", "en": "eng-ummmuhammad"}
NB_SOURATES, NB_VERSETS = 114, 6236

# Caractères arabes utilisés par la comparaison (codes Unicode écrits en clair)
KASHIDA = chr(0x0640)
ALIF = chr(0x0627)
FATHA, SOUKOUN, MADDA, HAMZA_HAUT, HAMZA_BAS = chr(0x064E), chr(0x0652), chr(0x0653), chr(0x0654), chr(0x0655)
TANWINS = {chr(c) for c in (0x064B, 0x064C, 0x064D, 0x08F0, 0x08F1, 0x08F2)}
LETTRES_APRES_TANWIN = {ALIF, chr(0x0649), chr(0x064A)}  # alif, alif maqsura, ya
ESPACES_FINS = {chr(c) for c in (0x200A, 0x2009, 0x200B, 0x2006, 0x2008, 0x202F)}
# Signes de pause et de hizb : propres à la mise en page, exclus de la comparaison
PAUSES = {chr(c) for c in (0x06D6, 0x06D7, 0x06D8, 0x06D9, 0x06DA, 0x06DB, 0x06DC, 0x06DE, 0x06E9)}
# Équivalences d'encodage entre les deux saisies (même graphie, codée différemment)
EQUIVALENCES = {
    chr(0x0671): ALIF,  # alif wasla
    chr(0x06CC): chr(0x064A), chr(0x0649): chr(0x064A),  # formes de ya
    chr(0x06A9): chr(0x0643),  # kaf
    chr(0x06C1): chr(0x0647), chr(0x06BE): chr(0x0647),  # ha
    chr(0x06E1): SOUKOUN, chr(0x06DF): SOUKOUN,  # soukoun uthmani, petit zéro arrondi
    chr(0x06E4): MADDA,  # petite madda
    HAMZA_BAS: HAMZA_HAUT,
    chr(0x08F0): chr(0x064B), chr(0x08F1): chr(0x064C), chr(0x08F2): chr(0x064D),  # tanwin ouvert
    chr(0x0656): chr(0x064D), chr(0x0657): chr(0x064C), chr(0x065E): chr(0x064B),
}


class ControleEchoue(Exception):
    pass


def verifier(condition: bool, message: str) -> None:
    if not condition:
        raise ControleEchoue(message)


def charger(edition: str, manifeste: dict) -> dict:
    chemin = BRONZE / f"{edition}.json"
    verifier(chemin.exists(), f"{chemin} absent : lance d'abord pipeline/ingest.py")
    contenu = chemin.read_bytes()
    verifier(edition in manifeste, f"{edition} absent du manifeste")
    verifier(hashlib.sha256(contenu).hexdigest() == manifeste[edition]["sha256"], f"{edition} : empreinte différente du manifeste")
    return json.loads(contenu)


def versets(donnees: dict, nom: str) -> dict[tuple[int, int], str]:
    liste = donnees["quran"]
    verifier(len(liste) == NB_VERSETS, f"{nom} : {len(liste)} versets au lieu de {NB_VERSETS}")
    resultat = {}
    for v in liste:
        cle = (v["chapter"], v["verse"])
        verifier(cle not in resultat, f"{nom} : verset {cle} en double")
        verifier(bool(v["text"].strip()), f"{nom} : verset {cle} vide")
        resultat[cle] = v["text"]
    return resultat


def est_marque(c: str) -> bool:
    return unicodedata.category(c) == "Mn"


def corriger_espaces(texte: str) -> tuple[str, int]:
    """Recolle l'alif (ou le ya) isolé par un espace parasite après un tanwin. Retourne (texte, nombre de corrections)."""
    mots = texte.split(" ")
    resultat: list[str] = []
    corrections = 0
    for mot in mots:
        lettres = [c for c in mot if not est_marque(c)]
        precedent = resultat[-1] if resultat else ""
        # le « mot » n'est qu'un alif ou un ya, et le mot précédent se termine par un tanwin
        if len(lettres) == 1 and lettres[0] in LETTRES_APRES_TANWIN and TANWINS & set(precedent[-3:]):
            resultat[-1] = precedent + mot
            corrections += 1
        else:
            resultat.append(mot)
    return " ".join(resultat), corrections


def mots_normalises(texte: str) -> list[str]:
    """Mots réduits à leurs lettres et voyelles, avec les équivalences d'encodage appliquées."""
    texte = "".join(c for c in texte if c not in ESPACES_FINS)
    texte = "".join(EQUIVALENCES.get(c, c) for c in texte)
    texte = unicodedata.normalize("NFD", texte)
    texte = "".join(EQUIVALENCES.get(c, c) for c in texte)
    sortie = []
    for mot in texte.split():
        jetons: list[list] = []
        for c in mot:
            if c in PAUSES or unicodedata.category(c) in ("Cf", "Zs"):
                continue
            if est_marque(c):
                if jetons:
                    jetons[-1][1].append(c)
                continue
            jetons.append([c, []])
        propres: list[list] = []
        i = 0
        while i < len(jetons):
            base, marques = jetons[i]
            if base == KASHIDA:
                suivant = jetons[i + 1] if i + 1 < len(jetons) else None
                if sorted(marques) == sorted([FATHA, HAMZA_HAUT]) and suivant and suivant[0] == ALIF and not suivant[1]:
                    propres.append([ALIF, [MADDA, HAMZA_HAUT]])  # hamza sur kashida + alif = alif + hamza + madda
                    i += 2
                    continue
                if propres:
                    propres[-1][1].extend(marques)  # kashida simplement graphique
                i += 1
                continue
            propres.append([base, list(marques)])
            i += 1
        forme = "".join(b + "".join(sorted(m)) for b, m in propres)
        if forme:
            sortie.append(forme)
    # alif isolé après un tanwin (même artefact que corrigé à l'affichage)
    recolles: list[str] = []
    for forme in sortie:
        if recolles and forme[:1] in (ALIF, chr(0x064A)) and len(forme) <= 3 and TANWINS & set(recolles[-1][-4:]):
            recolles[-1] += forme
        else:
            recolles.append(forme)
    return recolles


def main() -> int:
    try:
        manifeste = json.loads(MANIFESTE.read_text(encoding="utf-8"))
        info = charger("info", manifeste)
        affiche = versets(charger(AFFICHE, manifeste), AFFICHE)
        controle = versets(charger(CONTROLE, manifeste), CONTROLE)
        traductions = {lg: versets(charger(ed, manifeste), ed) for lg, ed in TRADUCTIONS.items()}

        # 1. Structure : 114 sourates, même découpage partout
        chapitres = info["chapters"]
        verifier(len(chapitres) == NB_SOURATES, f"info : {len(chapitres)} sourates au lieu de {NB_SOURATES}")
        attendus = {(c["chapter"], v["verse"]) for c in chapitres for v in c["verses"]}
        verifier(len(attendus) == NB_VERSETS, "info : nombre total de versets incorrect")
        for nom, textes in [(AFFICHE, affiche), (CONTROLE, controle), *[(e, traductions[l]) for l, e in TRADUCTIONS.items()]]:
            verifier(set(textes) == attendus, f"{nom} : découpage en versets différent de l'index")

        # 2. Correction documentée des espaces parasites
        corriges: dict[tuple[int, int], str] = {}
        total_corrections = 0
        for cle, texte in affiche.items():
            corriges[cle], n = corriger_espaces(texte)
            total_corrections += n

        # 3. Contre-vérification lettres et voyelles avec le texte de contrôle
        basmala_controle = controle[(1, 1)]
        ecarts_trouves = set()
        for cle in sorted(attendus):
            texte_controle = controle[cle]
            if cle[1] == 1 and cle[0] not in (1, 9) and texte_controle.startswith(basmala_controle + " "):
                texte_controle = texte_controle[len(basmala_controle) + 1 :]
            if mots_normalises(corriges[cle]) != mots_normalises(texte_controle):
                ecarts_trouves.add(f"{cle[0]}:{cle[1]}")
        connus = {e["verset"] for e in json.loads(ECARTS.read_text(encoding="utf-8"))["ecarts"]}
        nouveaux, disparus = sorted(ecarts_trouves - connus), sorted(connus - ecarts_trouves)
        verifier(not nouveaux, f"écarts NON répertoriés avec le texte de contrôle : {nouveaux[:20]}")
        verifier(not disparus, f"écarts répertoriés qui n'existent plus (mettre à jour data/coran/ecarts-connus.json) : {disparus}")

        # 4. Le texte affiché, une fois corrigé, ne diffère du texte source que par les espaces retirés
        for cle in attendus:
            verifier(corriges[cle].replace(" ", "") == affiche[cle].replace(" ", ""), f"{cle} : la correction a modifié autre chose que des espaces")

        # 5. Phonétique calculée par règles, contre-vérifiée avec une translittération publiée indépendante :
        #    mêmes consonnes « stables », dans le même ordre, pour chaque verset (sauf écarts connus et expliqués).
        publiee = versets(charger(PHONETIQUE_PUBLIEE, manifeste), PHONETIQUE_PUBLIEE)
        phon: dict[tuple[int, int], dict[str, str]] = {}
        ecarts_phon = set()
        for cle in sorted(attendus):
            mots = transcrire_verset(corriges[cle], cle[1] == 1)
            phon[cle] = phonetique(corriges[cle], cle[1] == 1)
            verifier(all(phon[cle].values()), f"phonétique vide pour {cle}")
            if squelette_calcule(mots) != squelette_publie(publiee[cle]):
                ecarts_phon.add(f"{cle[0]}:{cle[1]}")
        connus_phon = {e["verset"] for e in json.loads(ECARTS_PHONETIQUE.read_text(encoding="utf-8"))["ecarts"]}
        nouveaux, disparus = sorted(ecarts_phon - connus_phon), sorted(connus_phon - ecarts_phon)
        verifier(not nouveaux, f"phonétique : écarts NON répertoriés avec la translittération publiée : {nouveaux[:20]}")
        verifier(not disparus, f"phonétique : écarts répertoriés qui n'existent plus (mettre à jour {ECARTS_PHONETIQUE.name}) : {disparus}")

        # 6. Traductions : texte dans la bonne langue
        arabe = re.compile("[\N{ARABIC LETTER ALEF}-\N{ARABIC LETTER YEH}]")
        for lg, textes in traductions.items():
            for cle, t in textes.items():
                verifier(not arabe.search(t), f"traduction {lg} {cle} : contient de l'arabe")
    except ControleEchoue as e:
        print(f"CONTRÔLE ÉCHOUÉ : {e}\nRien n'a été publié.", file=sys.stderr)
        return 1

    # Publication : un fichier par sourate (chargé à la demande) et un index léger
    SORTIE_SOURATES.mkdir(parents=True, exist_ok=True)
    index_sourates = []
    for c in chapitres:
        n = c["chapter"]
        nb = len(c["verses"])
        donnees = {
            "n": n,
            "versets": [
                {
                    "v": v,
                    "ar": corriges[(n, v)],
                    "pf": phon[(n, v)]["fr"],
                    "pe": phon[(n, v)]["en"],
                    "fr": traductions["fr"][(n, v)].strip(),
                    "en": traductions["en"][(n, v)].strip(),
                }
                for v in range(1, nb + 1)
            ],
        }
        (SORTIE_SOURATES / f"{n}.json").write_text(json.dumps(donnees, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
        index_sourates.append(
            {"n": n, "nom": c["name"], "nomAr": c["arabicname"], "nomEn": c["englishname"], "revelation": c["revelation"], "versets": nb}
        )
    sections = [[r["start"]["chapter"], r["start"]["verse"], r["end"]["verse"]] for r in info["rukus"]["references"] if r["start"]["chapter"] == r["end"]["chapter"]]
    juz = [[j["start"]["chapter"], j["start"]["verse"], j["end"]["chapter"], j["end"]["verse"]] for j in info["juzs"]["references"]]
    verifier_juz = len(juz) == 30 and juz[0][:2] == [1, 1] and juz[-1][2:] == [114, 6]
    if not verifier_juz:
        print("CONTRÔLE ÉCHOUÉ : découpage en 30 juz' inattendu. Rien n'a été publié.", file=sys.stderr)
        return 1
    index = {
        "basmala": corriges[(1, 1)],
        "basmalaPhonetique": phon[(1, 1)],
        "juz": juz,
        "sourates": index_sourates,
        "sections": sections,
        "sources": {
            "texte": "Mushaf de Médine, version 13 du Complexe du roi Fahd (qurancomplex.gov.sa)",
            "controle": "Contre-vérifié avec la saisie de Khaled Hosny (github.com/khaledhosny/quran-data)",
            "fr": "Traduction du sens : Muhammad Hamidullah",
            "en": "Translation of the meaning: Saheeh International",
            "phonetique": "Phonétique calculée par règles depuis le texte arabe, contre-vérifiée avec la translittération « Quran Phonetics »",
            "depot": "https://github.com/fawazahmed0/quran-api",
            "commit": manifeste[AFFICHE]["commit"],
        },
    }
    SORTIE_INDEX.write_text(json.dumps(index, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    print(f"Contrôles OK : {NB_SOURATES} sourates, {NB_VERSETS} versets, même découpage dans les 4 sources.")
    print(f"Correction d'affichage : {total_corrections} espace(s) parasite(s) retiré(s) après un tanwin (aucune lettre ni voyelle modifiée).")
    print(f"Contre-vérification : lettres et voyelles identiques au texte de contrôle, sauf {len(connus)} écarts connus et expliqués.")
    print(f"Phonétique : {NB_VERSETS} versets calculés, consonnes identiques à la translittération publiée sauf {len(connus_phon)} écarts connus et expliqués.")
    print(f"Publié : {SORTIE_SOURATES.relative_to(RACINE)}/ (114 fichiers) et {SORTIE_INDEX.relative_to(RACINE)} ({len(sections)} sections)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
