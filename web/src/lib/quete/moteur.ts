// Moteur de la Quête : tirage des manches, points, niveaux, titres et badges.
// Tout est pur (aucun accès au stockage) pour être testé avec node.
// La Quête n'a pas de fin : le score et les niveaux n'ont pas de limite.

import { BANQUE } from "./banque.ts";
import { echantillon, entier, hasardDepuis, piocher, toutesLesFabriques, type DonneesQuete, type Fabrique, type Hasard } from "./generateurs.ts";
import { CATEGORIES, type Bilingue, type Categorie, type Difficulte, type Langue, type Question } from "./types.ts";

export const QUESTIONS_PAR_MANCHE = 10;
export const BONUS_PARFAIT = 50;
const MEMOIRE_RECENTS = 120;

// ---------- État enregistré ----------

export interface StatCategorie {
  bonnes: number;
  total: number;
}

export interface EtatQuete {
  version: 1;
  score: number;
  manches: number;
  parfaites: number;
  bonnes: number;
  total: number;
  meilleurCombo: number;
  parCategorie: Record<Categorie, StatCategorie>;
  badges: string[];
  recents: string[];
  depuis: string | null; // date de début de la partie en cours
}

export function etatInitial(): EtatQuete {
  return {
    version: 1,
    score: 0,
    manches: 0,
    parfaites: 0,
    bonnes: 0,
    total: 0,
    meilleurCombo: 0,
    parCategorie: Object.fromEntries(CATEGORIES.map((c) => [c, { bonnes: 0, total: 0 }])) as Record<Categorie, StatCategorie>,
    badges: [],
    recents: [],
    depuis: null,
  };
}

/** Relit un état enregistré, en complétant ce qui manquerait (ancienne version, stockage abîmé). */
export function normaliserEtat(brut: unknown): EtatQuete {
  const base = etatInitial();
  if (!brut || typeof brut !== "object") return base;
  const e = brut as Partial<EtatQuete>;
  const nombre = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);
  for (const c of CATEGORIES) {
    const s = e.parCategorie?.[c];
    base.parCategorie[c] = { bonnes: nombre(s?.bonnes), total: nombre(s?.total) };
  }
  return {
    ...base,
    score: nombre(e.score),
    manches: nombre(e.manches),
    parfaites: nombre(e.parfaites),
    bonnes: nombre(e.bonnes),
    total: nombre(e.total),
    meilleurCombo: nombre(e.meilleurCombo),
    badges: Array.isArray(e.badges) ? e.badges.filter((b) => typeof b === "string") : [],
    recents: Array.isArray(e.recents) ? e.recents.filter((b) => typeof b === "string").slice(-MEMOIRE_RECENTS) : [],
    depuis: typeof e.depuis === "string" ? e.depuis : null,
  };
}

// ---------- Niveaux et titres ----------

/** Niveau sans limite : il faut de plus en plus de points pour monter. */
export function niveau(score: number): number {
  return Math.floor(Math.sqrt(Math.max(0, score) / 40)) + 1;
}

export function scorePourNiveau(n: number): number {
  return 40 * (n - 1) ** 2;
}

/** Avancement dans le niveau en cours, entre 0 et 1. */
export function avancement(score: number): { niveau: number; debut: number; fin: number; ratio: number } {
  const n = niveau(score);
  const debut = scorePourNiveau(n);
  const fin = scorePourNiveau(n + 1);
  return { niveau: n, debut, fin, ratio: (score - debut) / (fin - debut) };
}

const TITRES: Bilingue[] = [
  { fr: "Voyageur", en: "Traveller" },
  { fr: "Marcheur", en: "Walker" },
  { fr: "Caravanier", en: "Caravaneer" },
  { fr: "Étudiant", en: "Student" },
  { fr: "Étudiant assidu", en: "Diligent student" },
  { fr: "Chercheur de science", en: "Seeker of knowledge" },
  { fr: "Compagnon des livres", en: "Companion of books" },
  { fr: "Gardien de la mémoire", en: "Keeper of memory" },
];

/** Un titre tous les 3 niveaux ; au-delà, des étoiles s'ajoutent sans fin. */
export function titre(n: number, langue: Langue): string {
  const rang = Math.floor((n - 1) / 3);
  const base = TITRES[Math.min(rang, TITRES.length - 1)]![langue];
  const etoiles = rang - (TITRES.length - 1);
  if (etoiles <= 0) return base;
  return etoiles <= 3 ? `${base} ${"✦".repeat(etoiles)}` : `${base} ✦${etoiles}`;
}

// ---------- Points ----------

export const COMBO_MAX = 10;

/** Points d'une bonne réponse : la difficulté, multipliée par la série en cours (plafonnée). */
export function points(difficulte: Difficulte, combo: number): number {
  return Math.round(difficulte * 10 * (1 + 0.1 * Math.min(Math.max(combo, 0), COMBO_MAX)));
}

export interface Reponse {
  id: string;
  categorie: Categorie;
  difficulte: Difficulte;
  correcte: boolean;
}

export interface BilanManche {
  etat: EtatQuete;
  gagnes: number;
  bonnes: number;
  parfaite: boolean;
  niveauAvant: number;
  niveauApres: number;
  nouveauxBadges: Badge[];
  meilleurComboManche: number;
}

/** Points d'une manche, réponse par réponse (le combo repart de zéro à chaque erreur). */
export function detailPoints(reponses: Reponse[]): { parReponse: number[]; total: number; meilleurCombo: number } {
  let combo = 0;
  let meilleur = 0;
  const parReponse = reponses.map((r) => {
    if (!r.correcte) {
      combo = 0;
      return 0;
    }
    const p = points(r.difficulte, combo);
    combo++;
    meilleur = Math.max(meilleur, combo);
    return p;
  });
  return { parReponse, total: parReponse.reduce((a, b) => a + b, 0), meilleurCombo: meilleur };
}

export function terminerManche(etat: EtatQuete, reponses: Reponse[], date = new Date().toISOString()): BilanManche {
  const { total, meilleurCombo } = detailPoints(reponses);
  const bonnes = reponses.filter((r) => r.correcte).length;
  const parfaite = reponses.length >= QUESTIONS_PAR_MANCHE && bonnes === reponses.length;
  const gagnes = total + (parfaite ? BONUS_PARFAIT : 0);

  const parCategorie = structuredClone(etat.parCategorie);
  for (const r of reponses) {
    parCategorie[r.categorie].total++;
    if (r.correcte) parCategorie[r.categorie].bonnes++;
  }
  const suivant: EtatQuete = {
    ...etat,
    score: etat.score + gagnes,
    manches: etat.manches + 1,
    parfaites: etat.parfaites + (parfaite ? 1 : 0),
    bonnes: etat.bonnes + bonnes,
    total: etat.total + reponses.length,
    meilleurCombo: Math.max(etat.meilleurCombo, meilleurCombo),
    parCategorie,
    recents: [...etat.recents, ...reponses.map((r) => r.id)].slice(-MEMOIRE_RECENTS),
    depuis: etat.depuis ?? date,
  };
  const nouveauxBadges = BADGES.filter((b) => !etat.badges.includes(b.id) && b.obtenu(suivant));
  suivant.badges = [...etat.badges, ...nouveauxBadges.map((b) => b.id)];
  return { etat: suivant, gagnes, bonnes, parfaite, niveauAvant: niveau(etat.score), niveauApres: niveau(suivant.score), nouveauxBadges, meilleurComboManche: meilleurCombo };
}

// ---------- Badges ----------

export interface Badge {
  id: string;
  icone: string; // nom d'icône dessinée dans l'interface
  nom: Bilingue;
  description: Bilingue;
  obtenu: (e: EtatQuete) => boolean;
}

const maitrise = (c: Categorie) => (e: EtatQuete) => e.parCategorie[c].bonnes >= 25;

export const BADGES: Badge[] = [
  { id: "premier-pas", icone: "pas", nom: { fr: "Premier pas", en: "First step" }, description: { fr: "Terminer une première manche.", en: "Finish a first round." }, obtenu: (e) => e.manches >= 1 },
  { id: "sans-faute", icone: "etoile", nom: { fr: "Sans faute", en: "Flawless" }, description: { fr: "Réussir une manche entière.", en: "Get a whole round right." }, obtenu: (e) => e.parfaites >= 1 },
  { id: "serie-10", icone: "flamme", nom: { fr: "En feu", en: "On fire" }, description: { fr: "Enchaîner 10 bonnes réponses.", en: "Get 10 right answers in a row." }, obtenu: (e) => e.meilleurCombo >= 10 },
  { id: "cent", icone: "livre", nom: { fr: "Cent réponses", en: "A hundred answers" }, description: { fr: "Donner 100 bonnes réponses.", en: "Give 100 right answers." }, obtenu: (e) => e.bonnes >= 100 },
  { id: "mille", icone: "lampe", nom: { fr: "Mille lumières", en: "A thousand lights" }, description: { fr: "Donner 1 000 bonnes réponses.", en: "Give 1,000 right answers." }, obtenu: (e) => e.bonnes >= 1000 },
  { id: "curieux", icone: "boussole", nom: { fr: "Esprit curieux", en: "Curious mind" }, description: { fr: "Répondre dans toutes les catégories.", en: "Answer in every category." }, obtenu: (e) => CATEGORIES.every((c) => e.parCategorie[c].total > 0) },
  { id: "niveau-5", icone: "chameau", nom: { fr: "En route", en: "On the road" }, description: { fr: "Atteindre le niveau 5.", en: "Reach level 5." }, obtenu: (e) => niveau(e.score) >= 5 },
  { id: "niveau-10", icone: "caravane", nom: { fr: "Longue route", en: "Long road" }, description: { fr: "Atteindre le niveau 10.", en: "Reach level 10." }, obtenu: (e) => niveau(e.score) >= 10 },
  { id: "niveau-25", icone: "croissant", nom: { fr: "Grand voyageur", en: "Great traveller" }, description: { fr: "Atteindre le niveau 25.", en: "Reach level 25." }, obtenu: (e) => niveau(e.score) >= 25 },
  { id: "maitre-coran", icone: "coran", nom: { fr: "Ami du Coran", en: "Friend of the Qur'an" }, description: { fr: "25 bonnes réponses sur le Coran.", en: "25 right answers about the Qur'an." }, obtenu: maitrise("coran") },
  { id: "maitre-hadith", icone: "plume", nom: { fr: "Ami des hadiths", en: "Friend of hadith" }, description: { fr: "25 bonnes réponses sur les hadiths.", en: "25 right answers about hadith." }, obtenu: maitrise("hadith") },
  { id: "maitre-sira", icone: "palmier", nom: { fr: "Sur les pas du Prophète ﷺ", en: "In the Prophet's ﷺ footsteps" }, description: { fr: "25 bonnes réponses sur la sîra.", en: "25 right answers about the sira." }, obtenu: maitrise("sira") },
  { id: "maitre-comportement", icone: "coeur", nom: { fr: "Bon caractère", en: "Good character" }, description: { fr: "25 bonnes réponses en situation.", en: "25 right answers in situations." }, obtenu: maitrise("comportement") },
];

// ---------- Tirage d'une manche ----------

export type Choix = Categorie | "melange";

/** Poids des difficultés selon le niveau : on monte doucement. */
export function poidsDifficultes(n: number): [number, number, number] {
  if (n <= 2) return [75, 25, 0];
  if (n <= 5) return [45, 45, 10];
  if (n <= 9) return [25, 50, 25];
  return [15, 40, 45];
}

function tirerDifficulte(h: Hasard, n: number): Difficulte {
  const poids = poidsDifficultes(n);
  let x = h() * poids.reduce((a, b) => a + b, 0);
  for (let i = 0; i < 3; i++) {
    x -= poids[i]!;
    if (x < 0) return (i + 1) as Difficulte;
  }
  return 2;
}

interface Candidat {
  categorie: Categorie;
  difficulte: Difficulte;
  poids: number;
  produire: (h: Hasard, l: Langue) => Question | null;
}

function candidats(d: DonneesQuete): Candidat[] {
  const editoriales: Candidat[] = BANQUE.map((q) => ({
    categorie: q.categorie,
    difficulte: q.difficulte,
    poids: 1,
    produire: (_h, l) => ({
      id: q.id, categorie: q.categorie, difficulte: q.difficulte, nonRelue: true, type: q.type,
      enonce: q.enonce[l], choix: q.choix.map((c) => c[l]), bonne: q.bonne, explication: q.explication[l],
    }),
  }));
  // Une fabrique produit beaucoup de questions différentes : elle pèse plus lourd qu'une question écrite.
  const fabriquees: Candidat[] = toutesLesFabriques(d).map((f: Fabrique) => ({
    categorie: f.categorie,
    difficulte: f.difficulte,
    poids: f.categorie === "histoire" ? 1 : 3,
    produire: (h, l) => f.fabriquer(h, l, d),
  }));
  return [...editoriales, ...fabriquees];
}

/** Mélange les choix (sauf vrai/faux) et remet l'index de la bonne réponse à jour. */
export function melangerChoix(q: Question, h: Hasard): Question {
  if (q.type === "ordre" || q.type === "vraifaux") return q;
  const ordre = echantillon(h, q.choix.map((_, i) => i), q.choix.length);
  return { ...q, choix: ordre.map((i) => q.choix[i]!), bonne: ordre.indexOf(q.bonne) };
}

/** Ordre de départ d'un exercice « remettre dans l'ordre » : jamais déjà rangé. */
export function desordre(elements: string[], h: Hasard): string[] {
  for (let essai = 0; essai < 20; essai++) {
    const m = echantillon(h, elements, elements.length);
    if (m.some((x, i) => x !== elements[i])) return m;
  }
  return [...elements].reverse();
}

export function tirerManche(options: { choix: Choix; score: number; recents: string[]; langue: Langue; graine: number; donnees: DonneesQuete; nombre?: number }): Question[] {
  const { choix, score, recents, langue, graine, donnees } = options;
  const nombre = options.nombre ?? QUESTIONS_PAR_MANCHE;
  const h = hasardDepuis(graine);
  const n = niveau(score);
  const tous = candidats(donnees);
  const deja = new Set(recents);
  const res: Question[] = [];
  const pris = new Set<string>();

  for (let essai = 0; res.length < nombre && essai < nombre * 40; essai++) {
    const categorie = choix === "melange" ? piocher(h, CATEGORIES) : choix;
    const voulue = tirerDifficulte(h, n);
    const dansCategorie = tous.filter((c) => c.categorie === categorie);
    // Si la difficulté voulue n'existe pas dans la catégorie, on prend la plus proche.
    const ecart = (c: Candidat) => Math.abs(c.difficulte - voulue);
    const meilleurEcart = Math.min(...dansCategorie.map(ecart));
    const pool = dansCategorie.filter((c) => ecart(c) === meilleurEcart);
    if (pool.length === 0) continue;

    let x = h() * pool.reduce((a, c) => a + c.poids, 0);
    let elu = pool[0]!;
    for (const c of pool) {
      x -= c.poids;
      if (x < 0) {
        elu = c;
        break;
      }
    }
    const q = elu.produire(h, langue);
    if (!q) continue;
    // Un même hadith ne revient pas deux fois dans la manche, même avec un autre mot masqué.
    const famille = q.id.startsWith("hadith:") ? q.id.split(":").slice(0, 3).join(":") : q.id;
    if (pris.has(famille)) continue;
    // Les questions vues récemment reviennent plus tard (sauf si on a déjà beaucoup cherché).
    if (deja.has(q.id) && essai < nombre * 25) continue;
    pris.add(famille);
    res.push(melangerChoix(q, h));
  }
  return res;
}

/** Graine pour une nouvelle manche. */
export function nouvelleGraine(): number {
  return entier(Math.random, 1, 2 ** 31 - 1);
}
