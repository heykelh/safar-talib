// Catégories des invocations et invocations tirées du Coran (texte affiché depuis le Coran vérifié).
import type { Bilingue } from "@/i18n/langues";

export const CATEGORIES_INVOCATIONS: { id: string; icone: string; nom: Bilingue }[] = [
  { id: "quotidien", icone: "🏠", nom: { fr: "Au quotidien", en: "Daily life" } },
  { id: "priere", icone: "🕌", nom: { fr: "La prière", en: "Prayer" } },
  { id: "matin-soir", icone: "🌅", nom: { fr: "Matin et soir", en: "Morning and evening" } },
  { id: "epreuves", icone: "🌧️", nom: { fr: "Dans l'épreuve", en: "In hardship" } },
  { id: "social", icone: "🤝", nom: { fr: "Avec les autres", en: "With others" } },
  { id: "voyage", icone: "🐪", nom: { fr: "En voyage", en: "Travel" } },
  { id: "nature", icone: "🌙", nom: { fr: "La nature", en: "Nature" } },
  { id: "ramadan", icone: "🌙", nom: { fr: "Ramadan", en: "Ramadan" } },
  { id: "coran", icone: "📖", nom: { fr: "Invocations du Coran", en: "Supplications from the Qur'an" } },
];

export interface InvocationCoran {
  id: string;
  sujet: Bilingue;
  s: number;
  d: number;
  f: number;
}

export const INVOCATIONS_CORAN: InvocationCoran[] = [
  { id: "c-bien", sujet: { fr: "Le bien ici-bas et dans l'au-delà", en: "Good in this world and the next" }, s: 2, d: 201, f: 201 },
  { id: "c-fardeau", sujet: { fr: "Ne pas être chargé au-delà de ses forces", en: "Not to be burdened beyond one's strength" }, s: 2, d: 286, f: 286 },
  { id: "c-coeur", sujet: { fr: "Un cœur ferme dans la guidée", en: "A heart firm in guidance" }, s: 3, d: 8, f: 8 },
  { id: "c-adam", sujet: { fr: "Le repentir d'Adam et Hawwa", en: "The repentance of Adam and Hawwa" }, s: 7, d: 23, f: 23 },
  { id: "c-prieres", sujet: { fr: "Pour soi, sa descendance et ses parents", en: "For oneself, one's offspring and parents" }, s: 14, d: 40, f: 41 },
  { id: "c-parents", sujet: { fr: "Pour ses parents", en: "For one's parents" }, s: 17, d: 24, f: 24 },
  { id: "c-caverne", sujet: { fr: "La miséricorde et la bonne direction", en: "Mercy and right guidance" }, s: 18, d: 10, f: 10 },
  { id: "c-moise", sujet: { fr: "Avant de parler ou d'affronter une difficulté", en: "Before speaking or facing a difficulty" }, s: 20, d: 25, f: 28 },
  { id: "c-science", sujet: { fr: "Pour augmenter en science", en: "To increase in knowledge" }, s: 20, d: 114, f: 114 },
  { id: "c-yunus", sujet: { fr: "L'invocation de Yunus dans la détresse", en: "The supplication of Yunus in distress" }, s: 21, d: 87, f: 87 },
  { id: "c-famille", sujet: { fr: "Pour sa famille", en: "For one's family" }, s: 25, d: 74, f: 74 },
  { id: "c-kursi", sujet: { fr: "Le verset du Trône (protection)", en: "The Verse of the Throne (protection)" }, s: 2, d: 255, f: 255 },
  { id: "c-falaq", sujet: { fr: "Se protéger : sourate al-Falaq", en: "Seeking protection: Surah al-Falaq" }, s: 113, d: 1, f: 5 },
  { id: "c-nas", sujet: { fr: "Se protéger : sourate an-Nas", en: "Seeking protection: Surah an-Nas" }, s: 114, d: 1, f: 6 },
];
