"""Couche bronze : télécharge les éditions sources, telles quelles, et enregistre leur empreinte.

Règles :
- La source est épinglée sur un commit précis (data/sources.json), jamais sur une branche.
- Le fichier téléchargé n'est jamais modifié.
- Si un fichier déjà connu change d'empreinte, le script s'arrête : c'est anormal.

Usage (depuis la racine du dépôt) :
    python pipeline/ingest.py
"""

from __future__ import annotations

import hashlib
import json
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SOURCES = RACINE / "data" / "sources.json"
BRONZE = RACINE / "data" / "bronze"
MANIFESTE = RACINE / "data" / "manifeste.json"


def sha256(contenu: bytes) -> str:
    return hashlib.sha256(contenu).hexdigest()


def telecharger(url: str) -> bytes:
    requete = urllib.request.Request(url, headers={"User-Agent": "safar-talib-pipeline/1.0"})
    with urllib.request.urlopen(requete, timeout=300) as reponse:
        if reponse.status != 200:
            raise RuntimeError(f"HTTP {reponse.status} pour {url}")
        return reponse.read()


def main() -> int:
    sources = json.loads(SOURCES.read_text(encoding="utf-8"))
    manifeste = json.loads(MANIFESTE.read_text(encoding="utf-8")) if MANIFESTE.exists() else {}
    BRONZE.mkdir(parents=True, exist_ok=True)

    for id_source, source in sources.items():
        for edition in source["editions"]:
            url = source["url_modele"].format(commit=source["commit"], edition=edition)
            connu = manifeste.get(edition)
            local = BRONZE / f"{edition}.json"
            if connu and connu.get("url") == url and local.exists() and sha256(local.read_bytes()) == connu["sha256"]:
                print(f"Déjà présent et intact : {edition}")
                continue
            print(f"Téléchargement : {edition}")
            contenu = telecharger(url)
            empreinte = sha256(contenu)

            if connu and connu.get("url") == url and connu["sha256"] != empreinte:
                print(
                    f"ERREUR : l'empreinte de {edition} a changé alors que la source est épinglée.\n"
                    f"  attendue : {connu['sha256']}\n  obtenue  : {empreinte}\n"
                    "Arrêt. Rien n'a été écrasé.",
                    file=sys.stderr,
                )
                return 1

            json.loads(contenu)  # le fichier doit être un JSON valide
            (BRONZE / f"{edition}.json").write_bytes(contenu)
            manifeste[edition] = {
                "source": id_source,
                "commit": source["commit"],
                "url": url,
                "sha256": empreinte,
                "octets": len(contenu),
                "telecharge_le": connu["telecharge_le"] if connu and connu.get("url") == url else datetime.now(timezone.utc).isoformat(timespec="seconds"),
            }
            print(f"  ok  sha256={empreinte[:16]}...  {len(contenu)} octets")

    MANIFESTE.write_text(json.dumps(manifeste, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Manifeste écrit : {MANIFESTE.relative_to(RACINE)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
