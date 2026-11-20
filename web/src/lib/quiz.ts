// Quiz « mot manquant », généré par du code, sans IA.
// Le texte affiché reste celui de la source : on masque un mot, on ne réécrit rien.
// Les mots commençant par une majuscule (noms d'Allah, noms propres) ne sont jamais masqués.

export type LangueQuiz = "fr" | "en";

export interface QuestionTrou {
  avant: string;
  apres: string;
  reponse: string;
  options: string[];
}

const MOTS_IGNORES: Record<LangueQuiz, Set<string>> = {
  fr: new Set([
    "lorsque", "pendant", "jusqu", "autres", "celles", "toutes", "encore", "toujours",
    "beaucoup", "personne", "quelque", "quelqu", "chacun", "chacune", "aucune", "certains",
    "certaines", "ensuite", "depuis", "devant", "derrière", "dessus", "dessous", "entre",
    "parmi", "puisque", "tandis", "laquelle", "lequel", "lesquels", "desquels", "duquel",
    "auprès", "contre", "comment", "pourquoi", "vraiment", "seulement", "rapporté",
  ]),
  en: new Set([
    "should", "without", "between", "because", "before", "whoever", "whatever", "himself",
    "herself", "themselves", "another", "anything", "something", "nothing", "everything",
    "therefore", "whether", "during", "against", "through", "although", "narrated",
    "authority", "related", "upon", "which", "where", "there", "these", "those", "their",
    "would", "could", "others", "hadeeth", "hadith", "pleased", "blessings",
    "that", "does", "what", "with", "from", "have", "this", "your", "will", "them", "they",
    "when", "then", "were", "been", "into", "than", "upon", "said",
  ]),
};

const MOT = /\p{L}+/gu;

/** Générateur pseudo-aléatoire reproductible : même graine, même question. */
function aleatoire(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function estCandidat(mot: string, langue: LangueQuiz, longueurMin: number): boolean {
  if (mot.length < longueurMin) return false;
  if (mot[0] !== mot[0]?.toLowerCase()) return false;
  return !MOTS_IGNORES[langue].has(mot.toLowerCase());
}

/** Zone de la parole rapportée, entre guillemets. À défaut, tout le texte. */
export function zoneParole(texte: string, langue: LangueQuiz = "fr"): { debut: number; fin: number } {
  const paires: [string, string][] = langue === "fr" ? [["«", "»"]] : [["“", "”"], ['"', '"']];
  for (const [ouvrant, fermant] of paires) {
    const debut = texte.indexOf(ouvrant);
    const fin = texte.lastIndexOf(fermant);
    if (debut >= 0 && fin > debut) return { debut: debut + 1, fin };
  }
  return { debut: 0, fin: texte.length };
}

export function motsCandidats(texte: string, langue: LangueQuiz = "fr"): { mot: string; index: number }[] {
  const { debut, fin } = zoneParole(texte, langue);
  // On préfère les mots longs ; pour un hadith très court, on accepte des mots de 4 lettres.
  for (const longueurMin of [6, 4]) {
    const resultat: { mot: string; index: number }[] = [];
    for (const m of texte.slice(debut, fin).matchAll(MOT)) {
      if (estCandidat(m[0], langue, longueurMin)) resultat.push({ mot: m[0], index: debut + (m.index ?? 0) });
    }
    if (resultat.length > 0) return resultat;
  }
  return [];
}

/** Réserve de mots pour les mauvaises réponses, tirée des autres textes du recueil. */
export function reserveDeMots(textes: string[], langue: LangueQuiz = "fr"): string[] {
  const vus = new Set<string>();
  for (const t of textes) for (const c of motsCandidats(t, langue)) vus.add(c.mot.toLowerCase());
  return [...vus].sort();
}

export function genererQuestion(texte: string, reserve: string[], graine: number, langue: LangueQuiz = "fr"): QuestionTrou | null {
  const candidats = motsCandidats(texte, langue);
  if (candidats.length === 0) return null;
  const hasard = aleatoire(graine);
  const choisi = candidats[Math.floor(hasard() * candidats.length)]!;
  const reponse = choisi.mot;

  // Un leurre ne doit pas figurer dans le texte, sinon la question deviendrait ambiguë.
  const motsDuTexte = new Set([...texte.matchAll(MOT)].map((m) => m[0].toLowerCase()));
  const proches = reserve.filter((m) => !motsDuTexte.has(m) && Math.abs(m.length - reponse.length) <= 3);
  const leurres: string[] = [];
  const pioche = proches.length >= 3 ? [...proches] : reserve.filter((m) => !motsDuTexte.has(m));
  while (leurres.length < 3 && pioche.length > 0) {
    const i = Math.floor(hasard() * pioche.length);
    leurres.push(pioche.splice(i, 1)[0]!);
  }

  const options = [reponse, ...leurres];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [options[i], options[j]] = [options[j]!, options[i]!];
  }

  return {
    avant: texte.slice(0, choisi.index),
    apres: texte.slice(choisi.index + reponse.length),
    reponse,
    options,
  };
}
