// Types de la Quête : catégories, questions et exercices.

export type Categorie = "coran" | "hadith" | "sira" | "pratique" | "histoire" | "comportement" | "vocabulaire";
export const CATEGORIES: Categorie[] = ["coran", "hadith", "sira", "pratique", "histoire", "comportement", "vocabulaire"];

export type Difficulte = 1 | 2 | 3;
export type Langue = "fr" | "en";
export type Bilingue = Record<Langue, string>;

interface Base {
  id: string; // identifiant stable, pour éviter de reposer la même question trop vite
  categorie: Categorie;
  difficulte: Difficulte;
  nonRelue: boolean; // contenu éditorial pas encore relu par le comité
}

/** QCM, situation (« que fais-tu ? ») ou vrai/faux : une seule bonne réponse parmi des choix. */
export interface QuestionChoix extends Base {
  type: "qcm" | "situation" | "vraifaux";
  enonce: string;
  arabe?: string; // texte arabe à afficher en grand (nom de sourate, terme)
  trou?: { avant: string; apres: string; source: string }; // texte à compléter, tiré mot pour mot de la source
  choix: string[];
  bonne: number;
  explication: string;
}

/** Remettre des éléments dans le bon ordre. */
export interface QuestionOrdre extends Base {
  type: "ordre";
  enonce: string;
  elements: string[]; // dans le bon ordre
  explication: string;
}

export type Question = QuestionChoix | QuestionOrdre;

/** Question rédigée à la main, dans les deux langues. */
export interface QuestionEditoriale {
  id: string;
  categorie: Categorie;
  difficulte: Difficulte;
  type: "qcm" | "situation" | "vraifaux";
  enonce: Bilingue;
  choix: Bilingue[];
  bonne: number;
  explication: Bilingue;
}
