"""Bibliothèque de hadiths : contrôle des grands recueils et calcul des empreintes par chapitre.

L'application ne stocke pas ces recueils (près de 100 Mo) : elle lit chaque chapitre sur le CDN de la
source, au commit épinglé, puis recalcule son empreinte et refuse d'afficher un texte qui ne correspond
pas à celle calculée ici. Le texte affiché est donc, mot pour mot, celui qui a été contrôlé.

Empreinte d'un chapitre (même calcul en Python et dans le navigateur) :
    sha256( lignes « numéro TAB texte TAB degrés » jointes par des sauts de ligne, en UTF-8 )
    avec degrés = « savant=degré » joints par « | ».

Les sélections thématiques (Ramadan, Hajj, sermon...) sont listées dans data/themes/*.json :
seule la sélection est éditoriale, le texte est recopié depuis la source.

Usage (depuis la racine du dépôt, après pipeline/ingest.py) :
    python pipeline/bibliotheque.py
"""

from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
BRONZE = RACINE / "data" / "bronze"
MANIFESTE = RACINE / "data" / "manifeste.json"
SOURCES = RACINE / "data" / "sources.json"
THEMES = RACINE / "data" / "themes"
SORTIE = RACINE / "web" / "src" / "data" / "bibliotheque.json"
SORTIE_THEMES = RACINE / "web" / "src" / "data" / "themes"

LIVRES = [
    {"id": "bukhari", "nom": {"fr": "Sahih al-Bukhari", "en": "Sahih al-Bukhari"}, "auteur": {"fr": "L'imam al-Bukhari (mort en 256 H)", "en": "Imam al-Bukhari (d. 256 AH)"}, "langues": ["ara", "eng", "fra"], "traducteurs": {"eng": "Muhsin Khan"}},
    {"id": "muslim", "nom": {"fr": "Sahih Muslim", "en": "Sahih Muslim"}, "auteur": {"fr": "L'imam Muslim (mort en 261 H)", "en": "Imam Muslim (d. 261 AH)"}, "langues": ["ara", "eng", "fra"], "traducteurs": {"eng": "Abdul Hamid Siddiqui"}},
    {"id": "abudawud", "nom": {"fr": "Sunan Abi Dawud", "en": "Sunan Abi Dawud"}, "auteur": {"fr": "Abu Dawud (mort en 275 H)", "en": "Abu Dawud (d. 275 AH)"}, "langues": ["ara", "eng", "fra"], "traducteurs": {}},
    {"id": "tirmidhi", "nom": {"fr": "Jami' at-Tirmidhi", "en": "Jami' at-Tirmidhi"}, "auteur": {"fr": "At-Tirmidhi (mort en 279 H)", "en": "At-Tirmidhi (d. 279 AH)"}, "langues": ["ara", "eng"], "traducteurs": {}},
    {"id": "nasai", "nom": {"fr": "Sunan an-Nasa'i", "en": "Sunan an-Nasa'i"}, "auteur": {"fr": "An-Nasa'i (mort en 303 H)", "en": "An-Nasa'i (d. 303 AH)"}, "langues": ["ara", "eng", "fra"], "traducteurs": {}},
    {"id": "ibnmajah", "nom": {"fr": "Sunan Ibn Majah", "en": "Sunan Ibn Majah"}, "auteur": {"fr": "Ibn Majah (mort en 273 H)", "en": "Ibn Majah (d. 273 AH)"}, "langues": ["ara", "eng", "fra"], "traducteurs": {}},
    {"id": "malik", "nom": {"fr": "Al-Muwatta'", "en": "Al-Muwatta'"}, "auteur": {"fr": "L'imam Malik (mort en 179 H)", "en": "Imam Malik (d. 179 AH)"}, "langues": ["ara", "eng"], "traducteurs": {}},
    {"id": "qudsi", "nom": {"fr": "Quarante hadiths qudsi", "en": "Forty Hadith Qudsi"}, "auteur": {"fr": "Recueil proposé par la source", "en": "Collection provided by the source"}, "langues": ["ara", "eng", "fra"], "traducteurs": {}},
]
# La traduction française d'al-Muwatta' n'a pas la même numérotation que le texte arabe (1899 numéros
# contre 1858) : elle est écartée, l'application affiche l'arabe et l'anglais.

sys.path.insert(0, str(Path(__file__).resolve().parent))
from phonetique import phonetique_standard  # noqa: E402

SIGNES = "[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]*"


def sans_signes(texte: str) -> str:
    return re.sub(SIGNES, "", texte)


def trouver_arabe(texte: str, motif: str, depuis: int = 0) -> tuple[int, int] | None:
    """Position du motif dans le texte en ignorant les signes (voyelles, shadda...) et les espaces du motif."""
    lettres = [c for c in sans_signes(motif) if not c.isspace()]
    if not lettres:
        return None
    modele = (SIGNES + r"[\s\u060C\u200F]*").join(re.escape(c) for c in lettres) + SIGNES
    m = re.compile(modele).search(texte, depuis)
    return (m.start(), m.end()) if m else None


ARABE = re.compile("[\N{ARABIC LETTER ALEF}-\N{ARABIC LETTER YEH}]")


class ControleEchoue(Exception):
    pass


def verifier(condition: bool, message: str) -> None:
    if not condition:
        raise ControleEchoue(message)


def numero(n: int | float) -> str:
    """Même écriture qu'en JavaScript (String(n)) : 12 et non 12.0."""
    return str(int(n)) if float(n).is_integer() else repr(float(n))


def degres(h: dict) -> str:
    return "|".join(f"{g['name']}={g['grade']}" for g in h.get("grades") or [])


def empreinte(hadiths: list[dict]) -> str:
    lignes = [f"{numero(h['hadithnumber'])}\t{h['text']}\t{degres(h)}" for h in hadiths]
    return hashlib.sha256("\n".join(lignes).encode("utf-8")).hexdigest()


def charger(edition: str, manifeste: dict) -> dict:
    chemin = BRONZE / f"{edition}.json"
    verifier(chemin.exists(), f"{chemin} absent : lance d'abord pipeline/ingest.py")
    contenu = chemin.read_bytes()
    verifier(edition in manifeste, f"{edition} absent du manifeste")
    verifier(hashlib.sha256(contenu).hexdigest() == manifeste[edition]["sha256"], f"{edition} : empreinte différente du manifeste")
    return json.loads(contenu)


def main() -> int:
    manifeste = json.loads(MANIFESTE.read_text(encoding="utf-8"))
    commit = json.loads(SOURCES.read_text(encoding="utf-8"))["hadith-api-recueils"]["commit"]
    sortie_livres = []
    textes: dict[tuple[str, str], dict] = {}  # (livre, langue) -> {numéro: hadith}
    try:
        for livre in LIVRES:
            editions = {l: charger(f"{l}-{livre['id']}", manifeste) for l in livre["langues"]}
            ara = editions["ara"]
            numeros_ar = [h["hadithnumber"] for h in ara["hadiths"]]
            verifier(len(numeros_ar) == len(set(numeros_ar)), f"{livre['id']} : numéros en double")
            par_langue = {}
            for l, ed in editions.items():
                verifier([h["hadithnumber"] for h in ed["hadiths"]] == numeros_ar, f"{livre['id']} ({l}) : numérotation différente du texte arabe")
                for h_ar, h in zip(ara["hadiths"], ed["hadiths"]):
                    verifier(h["reference"]["book"] == h_ar["reference"]["book"], f"{livre['id']} ({l}) n°{h['hadithnumber']} : chapitre différent")
                par_langue[l] = ed["hadiths"]
                textes[(livre["id"], l)] = {numero(h["hadithnumber"]): h for h in ed["hadiths"]}
            vides_ar = sum(1 for h in ara["hadiths"] if not h["text"].strip())
            sans_arabe = sum(1 for h in ara["hadiths"] if h["text"].strip() and not ARABE.search(h["text"]))
            verifier(sans_arabe == 0, f"{livre['id']} : {sans_arabe} textes arabes sans lettre arabe")

            titres = ara["metadata"]["sections"]
            sections = []
            for cle_section in sorted({h["reference"]["book"] for h in ara["hadiths"]}):
                s = {"n": cle_section, "titre": titres.get(str(cle_section), "").strip()}
                groupe = {l: [h for h in hs if h["reference"]["book"] == cle_section] for l, hs in par_langue.items()}
                s["nb"] = len(groupe["ara"])
                s["premier"] = numero(groupe["ara"][0]["hadithnumber"])
                s["dernier"] = numero(groupe["ara"][-1]["hadithnumber"])
                s["empreintes"] = {l: empreinte(g) for l, g in groupe.items()}
                s["degres"] = sum(1 for h in groupe["ara"] if h.get("grades")) + sum(1 for h in groupe["eng"] if h.get("grades"))
                sections.append(s)
            sortie_livres.append(
                {
                    "id": livre["id"],
                    "nom": livre["nom"],
                    "auteur": livre["auteur"],
                    "langues": livre["langues"],
                    "traducteurs": livre["traducteurs"],
                    "nb": len(ara["hadiths"]),
                    "vides": vides_ar,
                    "sections": sections,
                }
            )
            print(f"  {livre['id']:<9} {len(ara['hadiths']):>5} hadiths, {len(sections):>3} chapitres, langues {', '.join(livre['langues'])}")

        # Sélections thématiques : texte recopié tel quel depuis la source
        SORTIE_THEMES.mkdir(parents=True, exist_ok=True)
        for fichier in sorted(THEMES.glob("*.json")):
            theme = json.loads(fichier.read_text(encoding="utf-8"))
            sortie = {"id": theme["id"], "hadiths": []}
            for ref in theme["hadiths"]:
                livre, num = ref["ref"].split(":")
                verifier((livre, "ara") in textes, f"thème {fichier.name} : recueil inconnu {livre}")
                verifier(num in textes[(livre, "ara")], f"thème {fichier.name} : {ref['ref']} introuvable")
                h_ar = textes[(livre, "ara")][num]
                entree = {
                    "ref": ref["ref"],
                    "livre": livre,
                    "numero": num,
                    "chapitre": h_ar["reference"]["book"],
                    "ar": h_ar["text"],
                    "en": textes[(livre, "eng")][num]["text"],
                    "fr": textes[(livre, "fra")][num]["text"] if (livre, "fra") in textes else "",
                    "degres": h_ar.get("grades") or textes[(livre, "eng")][num].get("grades") or [],
                    "sujet": ref["sujet"],
                }
                for cle in ("id", "categorie", "repetitions"):
                    if cle in ref:
                        entree[cle] = ref[cle]
                if "extrait" in ref:
                    debut = trouver_arabe(h_ar["text"], ref["extrait"]["debut"])
                    verifier(debut is not None, f"thème {fichier.name} : {ref.get('id', ref['ref'])} début d'extrait introuvable")
                    fin = trouver_arabe(h_ar["text"], ref["extrait"]["fin"], debut[0])
                    for _ in range(ref["extrait"].get("finOccurrence", 1) - 1):
                        fin = trouver_arabe(h_ar["text"], ref["extrait"]["fin"], fin[1]) if fin else None
                    verifier(fin is not None, f"thème {fichier.name} : {ref.get('id', ref['ref'])} fin d'extrait introuvable")
                    arabe = h_ar["text"][debut[0] : fin[1]].strip()
                    verifier(len(arabe) < 900, f"thème {fichier.name} : {ref.get('id', ref['ref'])} extrait trop long")
                    entree["extrait"] = {"ar": arabe, **phonetique_standard(arabe)}
                verifier(bool(entree["ar"].strip() and entree["en"].strip()), f"thème {fichier.name} : {ref['ref']} sans texte")
                for mot in ref.get("contient", []):
                    verifier(mot.lower() in entree["en"].lower(), f"thème {fichier.name} : {ref['ref']} ne contient pas « {mot} » (mauvais numéro ?)")
                sortie["hadiths"].append(entree)
            (SORTIE_THEMES / fichier.name).write_text(json.dumps(sortie, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
            print(f"  thème {theme['id']} : {len(sortie['hadiths'])} hadiths")
    except ControleEchoue as e:
        print(f"CONTRÔLE ÉCHOUÉ : {e}\nRien n'a été publié.", file=sys.stderr)
        return 1

    bibliotheque = {
        "commit": commit,
        "cdn": [
            f"https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@{commit}/editions/{{edition}}/sections/{{section}}.min.json",
            f"https://raw.githubusercontent.com/fawazahmed0/hadith-api/{commit}/editions/{{edition}}/sections/{{section}}.min.json",
        ],
        "livres": sortie_livres,
    }
    SORTIE.write_text(json.dumps(bibliotheque, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Publié : {SORTIE.relative_to(RACINE)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
