// Questions générées par du code à partir des données vérifiées (métadonnées du Coran, hadiths
// d'an-Nawawi, quiz des villes). Aucune IA : on ne fait que choisir, comparer et masquer.
// Les données sont passées en paramètre pour que les tests tournent sans Next.js.
//
// Choix volontaires :
// - aucune question « mecquoise ou médinoise » : le classement de plusieurs sourates est discuté ;
// - aucune question « la plus courte » : trois sourates ont 3 versets (al-Asr, al-Kawthar, an-Nasr) ;
// - les nombres de versets suivent le mushaf de Médine (lecture de Hafs) ; d'autres comptages existent.

import { genererQuestion } from "../quiz.ts";
import type { Bilingue, Categorie, Difficulte, Langue, Question } from "./types.ts";

export interface Sourate {
  n: number;
  nom: string;
  nomAr: string;
  versets: number;
}

export interface HadithQuete {
  numero: number;
  textes: Bilingue;
  relu: boolean; // traduction relue et validée par le comité
}

export interface QuestionVille {
  question: Bilingue;
  choix: Bilingue[];
  bonne: number;
  explication: Bilingue;
}

export interface DonneesQuete {
  sourates: Sourate[];
  hadiths: HadithQuete[];
  reserves: Record<Langue, string[]>; // mots-leurres pour les textes à trous
  villes: { slug: string; nom: Bilingue; quiz: QuestionVille[] }[];
}

export type Hasard = () => number;

export interface Fabrique {
  id: string;
  categorie: Categorie;
  difficulte: Difficulte;
  fabriquer: (hasard: Hasard, langue: Langue, d: DonneesQuete) => Question | null;
}

// ---------- Outils ----------

export function hasardDepuis(graine: number): Hasard {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function entier(hasard: Hasard, min: number, max: number): number {
  return min + Math.floor(hasard() * (max - min + 1));
}

export function piocher<T>(hasard: Hasard, liste: readonly T[]): T {
  return liste[Math.floor(hasard() * liste.length)]!;
}

/** k éléments distincts, dans un ordre aléatoire. */
export function echantillon<T>(hasard: Hasard, liste: readonly T[], k: number): T[] {
  const copie = [...liste];
  const res: T[] = [];
  while (res.length < k && copie.length > 0) res.push(copie.splice(Math.floor(hasard() * copie.length), 1)[0]!);
  return res;
}

const T = (langue: Langue, fr: string, en: string) => (langue === "fr" ? fr : en);
const sourate = (d: DonneesQuete, n: number) => d.sourates.find((s) => s.n === n)!;
const NOTE_COMPTAGE: Bilingue = {
  fr: "Comptage du mushaf de Médine (lecture de Hafs) ; d'autres traditions de lecture comptent parfois autrement.",
  en: "Count of the Medina mushaf (Hafs reading); some other reading traditions count slightly differently.",
};

/** Nombres leurres autour de la bonne valeur, tous différents et dans les bornes. */
function nombresProches(hasard: Hasard, bonne: number, ecart: number, min: number, max: number): number[] {
  const res = new Set<number>([bonne]);
  let essais = 0;
  while (res.size < 4 && essais++ < 200) {
    const v = bonne + (hasard() < 0.5 ? -1 : 1) * entier(hasard, 1, Math.max(2, ecart));
    if (v >= min && v <= max) res.add(v);
  }
  return [...res];
}

function choixUniques(bonne: string, leurres: string[]): string[] | null {
  const res = [bonne, ...leurres.filter((l) => l !== bonne)];
  const uniques = [...new Set(res)];
  return uniques.length >= 4 ? uniques.slice(0, 4) : null;
}

// ---------- Sens des noms de sourates (liste choisie : noms au sens clair et connu) ----------

export const SENS_SOURATES: Record<number, Bilingue> = {
  1: { fr: "L'Ouverture", en: "The Opening" },
  2: { fr: "La Vache", en: "The Cow" },
  4: { fr: "Les Femmes", en: "The Women" },
  5: { fr: "La Table servie", en: "The Table Spread" },
  6: { fr: "Les Bestiaux", en: "The Cattle" },
  8: { fr: "Le Butin", en: "The Spoils of War" },
  9: { fr: "Le Repentir", en: "Repentance" },
  13: { fr: "Le Tonnerre", en: "The Thunder" },
  16: { fr: "Les Abeilles", en: "The Bees" },
  18: { fr: "La Caverne", en: "The Cave" },
  21: { fr: "Les Prophètes", en: "The Prophets" },
  24: { fr: "La Lumière", en: "The Light" },
  25: { fr: "Le Discernement", en: "The Criterion" },
  27: { fr: "Les Fourmis", en: "The Ants" },
  29: { fr: "L'Araignée", en: "The Spider" },
  67: { fr: "La Royauté", en: "The Sovereignty" },
  78: { fr: "La Nouvelle", en: "The Announcement" },
  85: { fr: "Les Constellations", en: "The Constellations" },
  91: { fr: "Le Soleil", en: "The Sun" },
  92: { fr: "La Nuit", en: "The Night" },
  99: { fr: "La Secousse", en: "The Earthquake" },
  105: { fr: "L'Éléphant", en: "The Elephant" },
  108: { fr: "L'Abondance", en: "Abundance" },
  113: { fr: "L'Aube naissante", en: "The Daybreak" },
  114: { fr: "Les Hommes", en: "Mankind" },
};
const NUMEROS_SENS = Object.keys(SENS_SOURATES).map(Number);

// ---------- Fabriques : Coran ----------

function suivante(id: string, difficulte: Difficulte, min: number, max: number): Fabrique {
  return {
    id,
    categorie: "coran",
    difficulte,
    fabriquer: (h, l, d) => {
      const n = entier(h, min, max - 1);
      const s = sourate(d, n);
      const apres = sourate(d, n + 1);
      const leurres = echantillon(h, d.sourates.filter((x) => x.n !== n && x.n !== n + 1 && Math.abs(x.n - n) <= 12), 3).map((x) => x.nom);
      const choix = choixUniques(apres.nom, leurres);
      if (!choix) return null;
      return {
        id: `${id}:${n}`, categorie: "coran", difficulte, nonRelue: false, type: "qcm",
        enonce: T(l, `Quelle sourate vient juste après ${s.nom} (n° ${n}) ?`, `Which surah comes right after ${s.nom} (no. ${n})?`),
        arabe: s.nomAr,
        choix, bonne: 0,
        explication: T(l, `Après ${s.nom} vient ${apres.nom}, sourate n° ${n + 1}.`, `After ${s.nom} comes ${apres.nom}, surah no. ${n + 1}.`),
      };
    },
  };
}

function numero(id: string, difficulte: Difficulte, numeros: () => number[]): Fabrique {
  return {
    id,
    categorie: "coran",
    difficulte,
    fabriquer: (h, l, d) => {
      const n = piocher(h, numeros());
      const s = sourate(d, n);
      const choix = nombresProches(h, n, 6, 1, 114).map(String);
      if (choix.length < 4) return null;
      return {
        id: `${id}:${n}`, categorie: "coran", difficulte, nonRelue: false, type: "qcm",
        enonce: T(l, `Quel est le numéro de la sourate ${s.nom} dans le mushaf ?`, `What is the number of Surah ${s.nom} in the mushaf?`),
        arabe: s.nomAr,
        choix, bonne: 0,
        explication: T(l, `${s.nom} est la sourate n° ${n} sur 114.`, `${s.nom} is surah no. ${n} of 114.`),
      };
    },
  };
}

const intervalle = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const FABRIQUES_CORAN: Fabrique[] = [
  suivante("coran:suivante-amma", 1, 78, 114),
  suivante("coran:suivante", 2, 1, 77),
  numero("coran:numero-connue", 1, () => [1, 2, 18, 36, 67, 112, 113, 114]),
  numero("coran:numero-amma", 2, () => intervalle(78, 111)),
  numero("coran:numero", 3, () => intervalle(3, 77)),
  {
    id: "coran:arabe",
    categorie: "coran",
    difficulte: 2,
    fabriquer: (h, l, d) => {
      const s = piocher(h, d.sourates);
      const leurres = echantillon(h, d.sourates.filter((x) => x.n !== s.n), 3).map((x) => x.nom);
      const choix = choixUniques(s.nom, leurres);
      if (!choix) return null;
      return {
        id: `coran:arabe:${s.n}`, categorie: "coran", difficulte: 2, nonRelue: false, type: "qcm",
        enonce: T(l, "Quel est le nom de cette sourate, écrit en arabe ci-dessous ?", "Which surah is written in Arabic below?"),
        arabe: s.nomAr,
        choix, bonne: 0,
        explication: T(l, `C'est la sourate ${s.nom}, n° ${s.n}.`, `It is Surah ${s.nom}, no. ${s.n}.`),
      };
    },
  },
  {
    id: "coran:versets",
    categorie: "coran",
    difficulte: 3,
    fabriquer: (h, l, d) => {
      const s = piocher(h, d.sourates);
      const choix = nombresProches(h, s.versets, Math.ceil(s.versets * 0.25), 3, 286).map(String);
      if (choix.length < 4) return null;
      return {
        id: `coran:versets:${s.n}`, categorie: "coran", difficulte: 3, nonRelue: false, type: "qcm",
        enonce: T(l, `Combien de versets compte la sourate ${s.nom} ?`, `How many verses does Surah ${s.nom} have?`),
        arabe: s.nomAr,
        choix, bonne: 0,
        explication: `${T(l, `${s.nom} compte ${s.versets} versets.`, `${s.nom} has ${s.versets} verses.`)} ${NOTE_COMPTAGE[l]}`,
      };
    },
  },
  {
    id: "coran:versets-vf",
    categorie: "coran",
    difficulte: 2,
    fabriquer: (h, l, d) => {
      const s = piocher(h, d.sourates.filter((x) => x.n >= 78 || [1, 18, 36, 67].includes(x.n)));
      const vrai = h() < 0.5;
      const annonce = vrai ? s.versets : nombresProches(h, s.versets, 3, 3, 286).find((v) => v !== s.versets)!;
      return {
        id: `coran:versets-vf:${s.n}`, categorie: "coran", difficulte: 2, nonRelue: false, type: "vraifaux",
        enonce: T(l, `La sourate ${s.nom} compte ${annonce} versets.`, `Surah ${s.nom} has ${annonce} verses.`),
        arabe: s.nomAr,
        choix: [T(l, "Vrai", "True"), T(l, "Faux", "False")], bonne: vrai ? 0 : 1,
        explication: `${T(l, vrai ? "Vrai" : "Faux", vrai ? "True" : "False")}${T(l, " : ", ": ")}${T(l, `elle compte ${s.versets} versets.`, `it has ${s.versets} verses.`)} ${NOTE_COMPTAGE[l]}`,
      };
    },
  },
  {
    id: "coran:plus-longue",
    categorie: "coran",
    difficulte: 2,
    fabriquer: (h, l, d) => {
      const tirage = echantillon(h, d.sourates, 4);
      const comptes = new Set(tirage.map((s) => s.versets));
      if (comptes.size < 4) return null; // égalité : la question serait ambiguë
      const max = tirage.reduce((a, b) => (b.versets > a.versets ? b : a));
      const choix = [max.nom, ...tirage.filter((s) => s !== max).map((s) => s.nom)];
      return {
        id: `coran:plus-longue:${tirage.map((s) => s.n).sort((a, b) => a - b).join("-")}`, categorie: "coran", difficulte: 2, nonRelue: false, type: "qcm",
        enonce: T(l, "Laquelle de ces sourates compte le plus de versets ?", "Which of these surahs has the most verses?"),
        choix, bonne: 0,
        explication: `${tirage.map((s) => `${s.nom}${T(l, " : ", ": ")}${s.versets}`).join(T(l, " ; ", "; "))}. ${NOTE_COMPTAGE[l]}`,
      };
    },
  },
  ordreSourates("coran:ordre-amma", 1, (h, d) => echantillon(h, d.sourates.filter((s) => s.n >= 93), 4)),
  ordreSourates("coran:ordre", 2, (h, d) => echantillon(h, d.sourates, 4)),
  ordreSourates("coran:ordre-proches", 3, (h, d) => {
    const debut = entier(h, 1, 105);
    return echantillon(h, d.sourates.filter((s) => s.n >= debut && s.n < debut + 10), 4);
  }),
  {
    id: "coran:trois-dernieres",
    categorie: "coran",
    difficulte: 1,
    fabriquer: (h, l, d) => {
      const noms = (ns: number[]) => ns.map((n) => sourate(d, n).nom).join(", ");
      const fausses = echantillon(h, [[1, 2, 3], [108, 109, 110], [103, 105, 106], [109, 110, 111], [36, 55, 67]], 3);
      return {
        id: "coran:trois-dernieres", categorie: "coran", difficulte: 1, nonRelue: false, type: "qcm",
        enonce: T(l, "Quelles sont les trois dernières sourates du Coran ?", "What are the last three surahs of the Qur'an?"),
        choix: [noms([112, 113, 114]), ...fausses.map(noms)], bonne: 0,
        explication: T(l, `${noms([112, 113, 114])} : les sourates 112, 113 et 114. Les deux dernières sont appelées al-Mu'awwidhatayn, les deux sourates de protection.`, `${noms([112, 113, 114])}: surahs 112, 113 and 114. The last two are called al-Mu'awwidhatayn, the two surahs of seeking refuge.`),
      };
    },
  },
  {
    id: "coran:trois-dernieres-ordre",
    categorie: "coran",
    difficulte: 1,
    fabriquer: (_h, l, d) => ({
      id: "coran:trois-dernieres-ordre", categorie: "coran", difficulte: 1, nonRelue: false, type: "ordre",
      enonce: T(l, "Remets les trois dernières sourates du Coran dans l'ordre.", "Put the last three surahs of the Qur'an in order."),
      elements: [112, 113, 114].map((n) => sourate(d, n).nom),
      explication: T(l, "112, 113 puis 114 : c'est sur an-Nas que se termine le mushaf.", "112, 113 then 114: the mushaf ends with an-Nas."),
    }),
  },
];

function ordreSourates(id: string, difficulte: Difficulte, tirer: (h: Hasard, d: DonneesQuete) => { n: number; nom: string }[]): Fabrique {
  return {
    id,
    categorie: "coran",
    difficulte,
    fabriquer: (h, l, d) => {
      const tirage = tirer(h, d).sort((a, b) => a.n - b.n);
      if (tirage.length < 4) return null;
      return {
        id: `${id}:${tirage.map((s) => s.n).join("-")}`, categorie: "coran", difficulte, nonRelue: false, type: "ordre",
        enonce: T(l, "Remets ces sourates dans l'ordre du mushaf.", "Put these surahs in mushaf order."),
        elements: tirage.map((s) => s.nom),
        explication: tirage.map((s) => `${s.n}. ${s.nom}`).join(T(l, " ; ", "; ")),
      };
    },
  };
}

// ---------- Fabriques : vocabulaire (sens des noms de sourates) ----------

const FABRIQUES_VOCABULAIRE: Fabrique[] = [
  {
    id: "voc:sens-sourate",
    categorie: "vocabulaire",
    difficulte: 1,
    fabriquer: (h, l, d) => {
      const n = piocher(h, NUMEROS_SENS);
      const s = sourate(d, n);
      const leurres = echantillon(h, NUMEROS_SENS.filter((x) => x !== n), 3).map((x) => SENS_SOURATES[x]![l]);
      const choix = choixUniques(SENS_SOURATES[n]![l], leurres);
      if (!choix) return null;
      return {
        id: `voc:sens-sourate:${n}`, categorie: "vocabulaire", difficulte: 1, nonRelue: true, type: "qcm",
        enonce: T(l, `Que signifie le nom de la sourate ${s.nom} ?`, `What does the name of Surah ${s.nom} mean?`),
        arabe: s.nomAr,
        choix, bonne: 0,
        explication: T(l, `${s.nom} (n° ${n}) signifie « ${SENS_SOURATES[n]!.fr} ».`, `${s.nom} (no. ${n}) means "${SENS_SOURATES[n]!.en}".`),
      };
    },
  },
  {
    id: "voc:sourate-du-sens",
    categorie: "vocabulaire",
    difficulte: 2,
    fabriquer: (h, l, d) => {
      const n = piocher(h, NUMEROS_SENS);
      const leurres = echantillon(h, NUMEROS_SENS.filter((x) => x !== n), 3).map((x) => sourate(d, x).nom);
      const choix = choixUniques(sourate(d, n).nom, leurres);
      if (!choix) return null;
      return {
        id: `voc:sourate-du-sens:${n}`, categorie: "vocabulaire", difficulte: 2, nonRelue: true, type: "qcm",
        enonce: T(l, `Quelle sourate s'appelle « ${SENS_SOURATES[n]!.fr} » ?`, `Which surah is called "${SENS_SOURATES[n]!.en}"?`),
        choix, bonne: 0,
        explication: T(l, `C'est ${sourate(d, n).nom}, la sourate n° ${n}.`, `It is ${sourate(d, n).nom}, surah no. ${n}.`),
      };
    },
  },
];

// ---------- Fabriques : hadith (texte à compléter, mot pour mot) ----------

function couper(texte: string, garder: number, depuisLaFin: boolean): string {
  const mots = texte.split(/(\s+)/);
  const nbMots = mots.filter((m) => m.trim()).length;
  if (nbMots <= garder) return texte;
  let compte = 0;
  if (depuisLaFin) {
    let i = mots.length;
    while (i > 0 && compte < garder) if (mots[--i]!.trim()) compte++;
    return `… ${mots.slice(i).join("")}`;
  }
  let i = 0;
  while (i < mots.length && compte < garder) if (mots[i++]!.trim()) compte++;
  return `${mots.slice(0, i).join("")} …`;
}

function trouHadith(id: string, difficulte: Difficulte, numeros: (d: DonneesQuete) => number[]): Fabrique {
  return {
    id,
    categorie: "hadith",
    difficulte,
    fabriquer: (h, l, d) => {
      const possibles = d.hadiths.filter((x) => numeros(d).includes(x.numero));
      if (possibles.length === 0) return null;
      const hadith = piocher(h, possibles);
      const q = genererQuestion(hadith.textes[l], d.reserves[l], entier(h, 1, 1e9), l);
      if (!q || new Set(q.options).size < 4) return null;
      return {
        id: `${id}:${hadith.numero}:${q.reponse.toLowerCase()}`, categorie: "hadith", difficulte, nonRelue: !hadith.relu, type: "qcm",
        enonce: T(l, "Quel mot manque dans ce hadith ?", "Which word is missing from this hadith?"),
        trou: {
          avant: couper(q.avant, 28, true),
          apres: couper(q.apres, 16, false),
          source: T(l, `Les 40 hadiths d'an-Nawawi, n° ${hadith.numero}`, `An-Nawawi's 40 Hadith, no. ${hadith.numero}`),
        },
        choix: [q.reponse, ...q.options.filter((o) => o !== q.reponse)], bonne: 0,
        explication: T(l, `Le mot manquant est « ${q.reponse} ». Lis le hadith en entier dans la partie Hadiths de l'application.`, `The missing word is "${q.reponse}". Read the full hadith in the Hadith section of the app.`),
      };
    },
  };
}

const FABRIQUES_HADITH: Fabrique[] = [
  trouHadith("hadith:trou-debut", 2, () => intervalle(1, 14)),
  trouHadith("hadith:trou", 3, () => intervalle(15, 42)),
];

// ---------- Fabriques : histoire (quiz des villes du voyage) ----------

function fabriquesVilles(d: DonneesQuete): Fabrique[] {
  return d.villes.flatMap((v) =>
    v.quiz.map((question, i): Fabrique => {
      const difficulte: Difficulte = i === 0 ? 1 : 2;
      return {
        id: `histoire:${v.slug}:${i}`,
        categorie: "histoire",
        difficulte,
        fabriquer: (_h, l) => ({
          id: `histoire:${v.slug}:${i}`, categorie: "histoire", difficulte, nonRelue: true, type: "qcm",
          enonce: question.question[l],
          choix: question.choix.map((c) => c[l]),
          bonne: question.bonne,
          explication: `${v.nom[l]}${T(l, " : ", ": ")}${question.explication[l]}`,
        }),
      };
    }),
  );
}

export function toutesLesFabriques(d: DonneesQuete): Fabrique[] {
  return [...FABRIQUES_CORAN, ...FABRIQUES_VOCABULAIRE, ...FABRIQUES_HADITH, ...fabriquesVilles(d)];
}
