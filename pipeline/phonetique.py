"""Phonétique du Coran calculée par des règles, à partir du texte arabe vérifié (mushaf de Médine).

Pas d'IA, pas de saisie à la main : chaque lettre et chaque signe du texte arabe est converti selon
des règles fixes et testées. Deux rendus :
- « fr » : lisible pour un francophone (ou, ch, dj, â, î, oû) ;
- « en » : translittération savante (u, sh, j, ā, ī, ū, ḥ, ṣ...).

Règles appliquées (lecture continue, avec arrêt en fin de verset) :
- lettres et voyelles brèves, tanwin, shadda (consonne doublée) ;
- voyelles longues (alif, waw, ya, petit alif suscrit, petits waw et ya) ;
- lettres muettes marquées dans le mushaf (petit zéro), alif après un tanwin ;
- alif de liaison (muet en continu, prononcé en début de verset) ;
- article : assimilé devant les lettres solaires ;
- assimilation (idgham) quand la lettre suivante porte une shadda, iqlab (n devient m) ;
- nom d'Allah ; lettres isolées en début de sourate (alif-lam-mim...) ;
- forme pausale à la fin du verset.

Ces règles donnent une aide à la lecture : elles ne remplacent pas l'apprentissage auprès d'un enseignant
(tajwid, durée des voyelles, nasalisation...).
"""

from __future__ import annotations

import re
import unicodedata

# ---------- Signes du mushaf (codes écrits en clair) ----------
FATHA, DAMMA, KASRA = chr(0x064E), chr(0x064F), chr(0x0650)
TANWIN = {chr(0x064B): "a", chr(0x08F0): "a", chr(0x064C): "u", chr(0x08F1): "u", chr(0x064D): "i", chr(0x08F2): "i"}
VOYELLES = {FATHA: "a", DAMMA: "u", KASRA: "i"}
SHADDA = chr(0x0651)
SOUKOUN = chr(0x06E1)  # soukoun du mushaf de Médine
MUET = {chr(0x0652), chr(0x06E0)}  # petit zéro rond et rectangulaire : lettre non prononcée
MADDA = chr(0x0653)
HAMZA_HAUT, HAMZA_BAS = chr(0x0654), chr(0x0655)
ALIF_SUSCRIT = chr(0x0670)
PETIT_YA_HAUT = chr(0x06E7)
PETIT_MIM = {chr(0x06E2), chr(0x06ED)}  # iqlab
PETIT_NOUN = chr(0x06E8)

ALIF, ALIF_WASLA, ALIF_MAQSURA = chr(0x0627), chr(0x0671), chr(0x0649)
WAW, YA, HA, LAM, NOUN, TA_MARBUTA, HAMZA, TATWEEL = chr(0x0648), chr(0x064A), chr(0x0647), chr(0x0644), chr(0x0646), chr(0x0629), chr(0x0621), chr(0x0640)
PETIT_WAW, PETIT_YA = chr(0x06E5), chr(0x06E6)
PORTEURS_HAMZA = {ALIF, WAW, YA, ALIF_MAQSURA, TATWEEL}

CONSONNES = {
    chr(0x0628): "b", chr(0x062A): "t", chr(0x062B): "th", chr(0x062C): "j", chr(0x062D): "H", chr(0x062E): "kh",
    chr(0x062F): "d", chr(0x0630): "dh", chr(0x0631): "r", chr(0x0632): "z", chr(0x0633): "s", chr(0x0634): "sh",
    chr(0x0635): "S", chr(0x0636): "D", chr(0x0637): "T", chr(0x0638): "Z", chr(0x0639): "3", chr(0x063A): "gh",
    chr(0x0641): "f", chr(0x0642): "q", chr(0x0643): "k", LAM: "l", chr(0x0645): "m", NOUN: "n", HA: "h",
    WAW: "w", YA: "y", TA_MARBUTA: "t", HAMZA: "'",
}
SOLAIRES = {"t", "th", "d", "dh", "r", "z", "s", "sh", "S", "D", "T", "Z", "l", "n"}

# Noms des lettres isolées (début de certaines sourates)
NOMS_LETTRES = {
    ALIF: ["a", "l", "i", "f"], LAM: ["l", "A", "m"], chr(0x0645): ["m", "I", "m"], chr(0x0631): ["r", "A"],
    chr(0x0635): ["S", "A", "d"], chr(0x0643): ["k", "A", "f"], HA: ["h", "A"], YA: ["y", "A"], chr(0x0639): ["3", "a", "y", "n"],
    chr(0x0637): ["T", "A"], chr(0x0633): ["s", "I", "n"], chr(0x062D): ["H", "A"], chr(0x0642): ["q", "A", "f"], NOUN: ["n", "U", "n"],
}

# ---------- Rendus ----------
RENDU = {
    "en": {
        "b": "b", "t": "t", "th": "th", "j": "j", "H": "ḥ", "kh": "kh", "d": "d", "dh": "dh", "r": "r", "z": "z", "s": "s",
        "sh": "sh", "S": "ṣ", "D": "ḍ", "T": "ṭ", "Z": "ẓ", "3": "ʿ", "gh": "gh", "f": "f", "q": "q", "k": "k", "l": "l",
        "m": "m", "n": "n", "h": "h", "w": "w", "y": "y", "'": "'",
        "a": "a", "i": "i", "u": "u", "A": "ā", "I": "ī", "U": "ū",
    },
    "fr": {
        "b": "b", "t": "t", "th": "th", "j": "dj", "H": "ḥ", "kh": "kh", "d": "d", "dh": "dh", "r": "r", "z": "z", "s": "s",
        "sh": "ch", "S": "ṣ", "D": "ḍ", "T": "ṭ", "Z": "ẓ", "3": "ʿ", "gh": "gh", "f": "f", "q": "q", "k": "k", "l": "l",
        "m": "m", "n": "n", "h": "h", "w": "w", "y": "y", "'": "'",
        "a": "a", "i": "i", "u": "ou", "A": "â", "I": "î", "U": "oû",
    },
}
BREVES = {"a", "i", "u"}
LONGUES = {"a": "A", "i": "I", "u": "U"}
VOYELLE_SYMB = BREVES | {"A", "I", "U"}


class Lettre:
    __slots__ = ("base", "marques")

    def __init__(self, base: str, marques: set[str]):
        self.base = base
        self.marques = marques

    def voyelle(self) -> str | None:
        for m in self.marques:
            if m in VOYELLES:
                return VOYELLES[m]
        return None

    def tanwin(self) -> str | None:
        for m in self.marques:
            if m in TANWIN:
                return TANWIN[m]
        return None

    @property
    def muette(self) -> bool:
        return bool(self.marques & MUET)

    @property
    def shadda(self) -> bool:
        return SHADDA in self.marques

    @property
    def nue(self) -> bool:
        """Ni voyelle, ni tanwin, ni soukoun, ni shadda."""
        return not (self.voyelle() or self.tanwin() or SOUKOUN in self.marques or self.shadda)


def decouper(mot: str) -> list[Lettre]:
    lettres: list[Lettre] = []
    for c in mot:
        if unicodedata.category(c) == "Mn":
            if lettres:
                lettres[-1].marques.add(c)
        elif unicodedata.category(c) in ("Cf", "Zs"):
            continue
        else:
            lettres.append(Lettre(c, set()))
    # signes de pause : sans effet sur la prononciation en lecture continue
    return lettres


def est_hamza(l: Lettre) -> bool:
    return l.base == HAMZA or (l.base in PORTEURS_HAMZA and bool(l.marques & {HAMZA_HAUT, HAMZA_BAS}))


def est_lettres_isolees(lettres: list[Lettre]) -> bool:
    if not lettres:
        return False
    return all(l.base in NOMS_LETTRES and (l.nue or l.marques <= {MADDA}) for l in lettres) and (len(lettres) > 1 or MADDA in lettres[0].marques)


def suivante_prononcee(mots: list[list[Lettre]], m: int, i: int) -> Lettre | None:
    """Prochaine lettre prononcée (en sautant les lettres muettes et les alifs de liaison)."""
    while True:
        i += 1
        if i >= len(mots[m]):
            m, i = m + 1, 0
            if m >= len(mots):
                return None
            if not mots[m]:
                continue
        l = mots[m][i]
        if l.muette or l.base == ALIF_WASLA or (l.base in (ALIF, ALIF_MAQSURA) and l.nue):
            continue
        return l


def transcrire_verset(texte: str, debut_sourate: bool = False) -> list[list[str]]:
    """Texte arabe d'un verset -> liste de mots, chaque mot étant une liste de symboles."""
    mots = [decouper(m) for m in texte.split()]
    mots = [m for m in mots if m]
    sortie: list[list[str]] = []
    for mi, lettres in enumerate(mots):
        if mi == 0 and est_lettres_isolees(lettres) and (debut_sourate or len(mots) == 1):
            noms = [list(NOMS_LETTRES[l.base]) for l in lettres]
            mot: list[str] = []
            for k, n in enumerate(noms):
                if k:
                    mot.append("-")
                mot.extend(n)
            sortie.append(mot)
            continue
        mot = []
        tanwin_fath = False
        i = 0
        while i < len(lettres):
            l = lettres[i]
            precedente = lettres[i - 1] if i > 0 else None
            # nom d'Allah : lam + lam (shadda, fatha) + ha voyellé
            if (
                l.base == LAM and l.shadda and l.voyelle() == "a" and i + 1 < len(lettres) and lettres[i + 1].base == HA
                and (lettres[i + 1].voyelle() or lettres[i + 1].tanwin()) and precedente is not None and precedente.base == LAM
            ):
                if mot and mot[-1] == "l":
                    mot.pop()
                mot += ["l", "l", "A"]
                i += 1
                continue
            if l.muette:
                i += 1
                continue
            if l.base == PETIT_WAW or l.base == PETIT_YA:
                if mot and mot[-1] in BREVES:
                    mot[-1] = LONGUES[mot[-1]]
                i += 1
                continue
            if l.base == TATWEEL and not est_hamza(l):
                if PETIT_YA_HAUT in l.marques and mot and mot[-1] == "i":
                    mot[-1] = "I"
                i += 1
                continue
            if l.base == ALIF_WASLA:
                debut = mi == 0 and i == 0
                lam = lettres[i + 1] if i + 1 < len(lettres) else None
                apres = lettres[i + 2] if i + 2 < len(lettres) else None
                if lam is not None and lam.base == LAM and lam.nue and apres is not None:
                    if apres.shadda and apres.base in CONSONNES and apres.base != LAM:
                        c = CONSONNES[apres.base]  # article devant une lettre solaire : « ar-raHmân »
                        mot += (["a"] if debut else []) + [c, "-"]
                        lettres[i + 2] = Lettre(apres.base, apres.marques - {SHADDA})
                        i += 2
                        continue
                    if apres.base == LAM and apres.shadda:
                        if debut:
                            mot.append("a")  # « Allâh », « alladhî »
                        i += 1
                        continue
                if lam is not None and lam.base == LAM and (SOUKOUN in lam.marques or (lam.nue and apres is not None and not apres.shadda)):
                    mot += (["a"] if debut else []) + ["l", "-"]  # article devant une lettre lunaire
                    i += 2
                    continue
                if debut:
                    # verbe ou nom commençant par l'alif de liaison : voyelle de la 3e lettre
                    mot.append("u" if apres is not None and apres.voyelle() == "u" else "i")
                i += 1
                continue
            # voyelles longues portées par alif / waw / ya / alif maqsura sans signe
            if not est_hamza(l) and l.base in (ALIF, ALIF_MAQSURA, WAW, YA) and (l.nue or l.marques <= {MADDA, ALIF_SUSCRIT}):
                if l.base in (ALIF, ALIF_MAQSURA):
                    if tanwin_fath:
                        pass  # alif (ou ya) qui suit un tanwin : muet, sauf à la pause
                    elif ALIF_SUSCRIT in l.marques or (mot and mot[-1] == "a"):
                        if mot and mot[-1] == "a":
                            mot[-1] = "A"
                        elif mot and mot[-1] != "A":
                            mot.append("A")
                    i += 1
                    continue
                if l.base in (WAW, YA) and ALIF_SUSCRIT in l.marques and mot and mot[-1] == "a":
                    mot[-1] = "A"  # « Salâh », « zakâh » écrits avec un waw
                    i += 1
                    continue
                if l.base == WAW and mot and mot[-1] == "u":
                    mot[-1] = "U"
                    i += 1
                    continue
                if l.base == YA and mot and mot[-1] == "i":
                    mot[-1] = "I"
                    i += 1
                    continue
            tanwin_fath = False
            if l.base not in CONSONNES and not est_hamza(l):
                i += 1
                continue
            c = "'" if est_hamza(l) else CONSONNES[l.base]
            # assimilation : lettre sans signe suivie d'une lettre avec shadda
            if l.nue and not est_hamza(l):
                suivante = suivante_prononcee([lettres] + mots[mi + 1 :], 0, i)
                if suivante is not None and suivante.shadda:
                    i += 1
                    continue
            if c == "S" and chr(0x06DC) in l.marques:
                c = "s"  # sad surmonté d'un petit sin : lu « s » dans la lecture de Hafs
            if l.marques & PETIT_MIM and c == "n":
                c = "m"
            if l.shadda and not (mi == 0 and not mot):
                mot.append(c)  # pas de consonne doublée au tout début du verset
            mot.append(c)
            v = l.voyelle()
            t = l.tanwin()
            if v:
                mot.append(v)
            if ALIF_SUSCRIT in l.marques:
                if mot and mot[-1] == "a":
                    mot[-1] = "A"
                else:
                    mot.append("A")
            if PETIT_YA_HAUT in l.marques and mot and mot[-1] == "i":
                mot[-1] = "I"
            if not t and v and l.marques & PETIT_MIM and l.base != NOUN:
                mot.append("m")  # tanwin avec iqlab, noté voyelle + petit mim
                tanwin_fath = v == "a"
            if t:
                mot.append(t)
                suivante = suivante_prononcee([lettres] + mots[mi + 1 :], 0, i)
                if l.marques & PETIT_MIM:
                    mot.append("m")
                elif not (suivante is not None and suivante.shadda):
                    mot.append("n")
                tanwin_fath = t == "a"
            i += 1
        sortie.append(mot)

    # tanwin devant un alif de liaison : voyelle d'appui « i » (« nûhuni bnahû »)
    for k in range(len(sortie) - 1):
        if mots[k + 1] and mots[k + 1][0].base == ALIF_WASLA and len(sortie[k]) >= 2 and sortie[k][-1] == "n" and sortie[k][-2] in BREVES and any(l.tanwin() for l in mots[k][-2:]):
            sortie[k].append("i")
    # voyelle longue raccourcie devant un alif de liaison (« fî al-ardi » se lit « fil-ardi »)
    for k in range(len(sortie) - 1):
        if mots[k + 1] and mots[k + 1][0].base == ALIF_WASLA and sortie[k] and sortie[k][-1] in ("A", "I", "U"):
            court = {"A": "a", "I": "i", "U": "u"}[sortie[k][-1]]
            sortie[k][-1] = court
    pause(sortie, mots[-1] if mots else [])
    return sortie


def pause(sortie: list[list[str]], dernier: list[Lettre]) -> None:
    """Forme pausale du dernier mot du verset."""
    if not sortie or not sortie[-1] or "-" in sortie[-1] and len(sortie) == 1 and not dernier:
        return
    mot = sortie[-1]
    if dernier and est_lettres_isolees(dernier):
        return
    ta_marbuta = any(l.base == TA_MARBUTA for l in dernier[-2:]) if dernier else False
    tanwin_fath_ecrit = bool(dernier) and dernier[-1].base in (ALIF, ALIF_MAQSURA) and any(l.tanwin() == "a" or (l.marques & PETIT_MIM and l.voyelle() == "a") for l in dernier[-3:])
    # petit waw / ya de prolongation : tombent à la pause
    if dernier and dernier[-1].base in (PETIT_WAW, PETIT_YA) and mot[-1] in ("U", "I"):
        mot[-1] = {"U": "u", "I": "i"}[mot[-1]]
    if len(mot) >= 2 and mot[-1] in ("n", "m") and mot[-2] in BREVES and any(l.tanwin() or (l.marques & PETIT_MIM and l.base != NOUN) for l in dernier[-3:]):
        voyelle = mot[-2]
        del mot[-2:]
        if voyelle == "a" and (tanwin_fath_ecrit or not ta_marbuta):
            mot.append("A")
    elif mot[-1] in BREVES:
        mot.pop()
    elif mot[-1] in BREVES and len(mot) >= 2:
        mot.pop()
    if ta_marbuta and mot and mot[-1] == "t":
        mot[-1] = "h"
    if mot and mot[-1] == "-":
        mot.pop()


def rendre(mots: list[list[str]], langue: str) -> str:
    table = RENDU[langue]
    fusion: list[list[str]] = []
    for m in mots:
        m = list(m)
        # assimilation entre deux mots : « hudan » + « mmin » s'écrit « hudam-min »
        if fusion and len(m) >= 3 and m[0] == m[1] and m[0] not in VOYELLE_SYMB and m[0] != "-" and fusion[-1] and fusion[-1][-1] in VOYELLE_SYMB | {"n"}:
            if fusion[-1][-1] == "n":
                fusion[-1].pop()
            fusion[-1] += [m[0], "-"] + m[1:]
        else:
            fusion.append(m)
    mots = fusion
    resultat = []
    for k, mot in enumerate(mots):
        morceaux = []
        for j, sym in enumerate(mot):
            morceaux.append(table.get(sym, sym))
            # « k » + « h » ne doit pas se lire « kh » (idem s+h, t+h, d+h, g+h)
            if sym in ("k", "s", "t", "d", "sh", "kh", "gh", "th", "dh") and j + 1 < len(mot) and mot[j + 1] == "h":
                morceaux.append("·")
        texte = "".join(morceaux)
        # hamza en début de mot : pas d'apostrophe
        if texte.startswith("'"):
            texte = texte[1:]
        texte = texte.replace("-'", "-")
        resultat.append(texte)
    phrase = " ".join(r for r in resultat if r)
    # nom d'Allah en majuscule
    for forme in ("llāh", "llâh"):
        phrase = re.sub(rf"(^|\s)a{forme}", rf"\1A{forme}", phrase)
    return phrase[:1].upper() + phrase[1:]


def phonetique(texte: str, debut_sourate: bool = False) -> dict[str, str]:
    mots = transcrire_verset(texte, debut_sourate)
    return {"fr": rendre(mots, "fr"), "en": rendre(mots, "en")}


# ---------- Contre-vérification avec une translittération publiée ----------

# Consonnes « stables » : jamais modifiées par l'assimilation ni par la pause.
STABLES = {"b", "th", "j", "H", "kh", "d", "dh", "z", "s", "sh", "S", "D", "T", "Z", "3", "gh", "f", "q", "k"}


def squelette_calcule(mots: list[list[str]]) -> list[str]:
    res: list[str] = []
    for mot in mots:
        for s in mot:
            if s in STABLES and (not res or res[-1] != s):
                res.append(s)
    return res


def squelette_publie(texte: str) -> list[str]:
    """Translittération « Quran Phonetics » (quran-api) -> consonnes stables, doublons fusionnés."""
    t = texte.lower()
    paires = [("kh", "kh"), ("gh", "gh"), ("sh", "sh"), ("th", "th"), ("dh", "dh")]
    simples = {"b": "b", "j": "j", "ĥ": "H", "d": "d", "z": "z", "s": "s", "ş": "S", "đ": "D", "ţ": "T", "ž": "Z", "`": "3", "f": "f", "q": "q", "k": "k"}
    res: list[str] = []
    i = 0
    while i < len(t):
        deux = t[i : i + 2]
        sym = None
        for p, s in paires:
            if deux == p:
                sym, i = s, i + 2
                break
        if sym is None:
            sym = simples.get(t[i])
            i += 1
        if sym and (not res or res[-1] != sym):
            res.append(sym)
    return res


# ---------- Texte arabe « standard » (hadiths, invocations) ----------
# Dans les recueils de hadiths, le soukoun est U+0652 (et non le petit zéro « muet » du mushaf),
# et l'alif de liaison est un alif nu en début de mot. On convertit vers les conventions du mushaf
# avant d'appliquer les mêmes règles.

PONCTUATION = set("\u060C\u061B\u061F\u06D4.,;:!?\"'()[]{}«»\u200F\u200E")
ALIF_HAMZA_HAUT, ALIF_HAMZA_BAS, ALIF_MADDA = chr(0x0623), chr(0x0625), chr(0x0622)


# squelette du mot -> position de la lettre qui porte le « a » long non écrit
MOTS_ALIF_CACHE = {"هذا": 0, "هذه": 0, "هذان": 0, "هؤلاء": 0, "ذلك": 0, "ذلكم": 0, "لكن": 0, "اله": 1, "الهه": 1, "الرحمن": 4}
PREFIXES = {WAW, chr(0x0641), chr(0x0628), chr(0x0643), LAM}  # wa, fa, bi, ka, li


def vers_mushaf(texte: str) -> str:
    texte = "".join(c for c in texte if c not in PONCTUATION)
    texte = (
        texte.replace(ALIF_HAMZA_HAUT, ALIF + HAMZA_HAUT)
        .replace(ALIF_HAMZA_BAS, ALIF + HAMZA_BAS)
        .replace(ALIF_MADDA, HAMZA + FATHA + ALIF)
        .replace(chr(0x0626), YA + HAMZA_HAUT)
        .replace(chr(0x0624), WAW + HAMZA_HAUT)
    )
    texte = texte.replace(chr(0x0652), SOUKOUN)
    mots = []
    for mot in texte.split():
        lettres = decouper(mot)
        # « lâ » : les signes sont écrits sur l'alif dans les recueils ; ils appartiennent au lam
        for i in range(len(lettres) - 1):
            if lettres[i].base == LAM and lettres[i + 1].base == ALIF and not lettres[i].marques and lettres[i + 1].marques & ({FATHA, SHADDA} | set(TANWIN)) and not lettres[i + 1].marques & {HAMZA_HAUT, HAMZA_BAS}:
                lettres[i].marques, lettres[i + 1].marques = lettres[i + 1].marques, set()
        # mots courants écrits sans alif de prolongation dans l'orthographe usuelle (hādhā, dhālika, ilāh...)
        squelette = "".join(l.base for l in lettres if l.base not in (HAMZA,))
        for prefixe in ("", WAW, chr(0x0641), chr(0x0628), LAM, chr(0x0643)):
            if prefixe and not squelette.startswith(prefixe):
                continue
            reste = squelette[len(prefixe):]
            cible = MOTS_ALIF_CACHE.get(reste)
            if cible is not None:
                l = lettres[len(prefixe) + cible]
                if FATHA in l.marques and ALIF_SUSCRIT not in l.marques:
                    l.marques.add(ALIF_SUSCRIT)
                break
        # alif de liaison : alif nu en début de mot, ou juste après un préfixe (wa, fa, bi, ka, li)
        for i, l in enumerate(lettres):
            if l.base == ALIF and not l.marques and (i == 0 or (i == 1 and lettres[0].base in PREFIXES and lettres[0].voyelle())) and i + 1 < len(lettres):
                suivante = lettres[i + 1]
                # un alif de liaison est suivi d'une consonne sans voyelle (ou de l'article) ;
                # un alif de prolongation (« bâraka », « kâna ») est suivi d'une consonne voyellée
                if i == 0 or SOUKOUN in suivante.marques or suivante.base == LAM:
                    l.base = ALIF_WASLA
        mots.append("".join(l.base + "".join(sorted(l.marques)) for l in lettres))
    return " ".join(mots)


def phonetique_standard(texte: str) -> dict[str, str]:
    return phonetique(vers_mushaf(texte), False)
