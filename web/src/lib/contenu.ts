import donnees from "@/data/nawawi.json";
import type { Langue } from "@/i18n/langues";

export type StatutRelecture = "non_relu" | "valide" | "a_corriger";

export interface Relecture {
  statut: StatutRelecture;
  relu_par: string | null;
  date: string | null;
  remarque: string | null;
}

export interface QueteHadith {
  fr: string;
  en: string;
  statut: "brouillon" | "valide";
  relu_par: string | null;
}

export interface Hadith {
  numero: number;
  en_correction: boolean;
  textes: { ar: string; fr: string; en: string } | null;
  relecture: { texte_ar: Relecture; traduction_fr: Relecture; traduction_en: Relecture };
  quete: QueteHadith | null;
  sources: Record<"ar" | "fr" | "en", { edition: string; url: string }>;
  commit: string;
}

export interface Recueil {
  recueil: string;
  licence_source: string;
  depot_source: string;
  hadiths: Hadith[];
}

export const nawawi = donnees as Recueil;

export function hadithParNumero(numero: number): Hadith | undefined {
  return nawawi.hadiths.find((h) => h.numero === numero);
}

/** Les premiers mots de la parole rapportée, pour l'aperçu en liste. */
export function apercu(h: Hadith, langue: Langue, nombreMots = 9): string {
  if (!h.textes) return "";
  const texte = h.textes[langue];
  const [debut, fin] = langue === "fr" ? ["«", "»"] : texte.includes("“") ? ["“", "”"] : ['"', '"'];
  const i = texte.indexOf(debut);
  const j = texte.lastIndexOf(fin);
  const parole = i >= 0 && j > i ? texte.slice(i + 1, j) : texte;
  const mots = parole.trim().split(/\s+/);
  return mots.slice(0, nombreMots).join(" ") + (mots.length > nombreMots ? "…" : "");
}
